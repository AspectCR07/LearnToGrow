"""Train the Learn To Grow allocation model.

There is no public dataset of "correct" portfolios, so this is a teacher/student setup:

1. TEACHER (slow): simulate many market futures from the assumptions below, score thousands of
   candidate mixes in each, and pick the mix that best suits a given investor.
2. STUDENT (fast): a small neural network learns to reproduce the teacher for any investor, so
   the app can answer instantly on the device, offline, without sending anyone's details anywhere.

The output is only as good as ASSUMPTIONS. They are judgement calls informed by long-run Indian
market history, not forecasts. Edit them and re-run: python ml/train.py
"""
import hashlib
import json
import sys
import time
from pathlib import Path
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.neural_network import MLPRegressor

ROOT = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)

# ---- ASSUMPTIONS (nominal, per year) ---------------------------------------------------------
CLASSES = ["liquid", "fixed", "bonds", "gold", "large", "mid", "world"]
MEAN = np.array([5.8, 6.9, 7.2, 8.5, 12.5, 14.0, 11.5]) / 100
VOL = np.array([0.5, 0.4, 4.0, 15.0, 19.0, 25.0, 16.0]) / 100      # in ordinary years
CORR = np.array([
    [1.0, 0.3, 0.1, 0.0, 0.0, 0.0, 0.0],
    [0.3, 1.0, 0.1, 0.0, 0.0, 0.0, 0.0],
    [0.1, 0.1, 1.0, 0.1, 0.1, 0.1, 0.0],
    [0.0, 0.0, 0.1, 1.0, 0.0, 0.0, 0.1],
    [0.0, 0.0, 0.1, 0.0, 1.0, 0.85, 0.45],
    [0.0, 0.0, 0.1, 0.0, 0.85, 1.0, 0.40],
    [0.0, 0.0, 0.0, 0.1, 0.45, 0.40, 1.0],
])
CRASH_P = 0.08                                                      # about one year in twelve
CRASH = np.array([0, 0, 1, 10, -40, -50, -25]) / 100                # added in a crash year
CAPS = np.array([1.0, 1.0, 0.5, 0.20, 0.60, 0.25, 0.20])            # sanity limits per class
INFLATION = 0.05

N_PATHS, N_CAND, MAX_YEARS = 3000, 3000, 30
CACHE = ROOT / "ml/__pycache__/teacher.npz"       # delete, or pass --fresh, after editing assumptions


def market_paths():
    """Annual returns [paths, years, classes]; crash drag is added back so MEAN still holds."""
    chol = np.linalg.cholesky(CORR)
    z = rng.standard_normal((N_PATHS, MAX_YEARS, 7)) @ chol.T
    crash = rng.random((N_PATHS, MAX_YEARS, 1)) < CRASH_P
    r = MEAN - CRASH_P * CRASH + z * VOL + crash * CRASH
    return np.maximum(r, -0.9).astype(np.float32)


def candidates():
    # Half built top-down (shares / gold / steady), so share-heavy mixes are well covered;
    # half fully random, so unusual mixes get a fair hearing too.
    n = 12000
    eq, au = rng.random(n), rng.random(n) * 0.2
    au = np.minimum(au, 1 - eq)
    e, d = rng.dirichlet([6, 2, 2], n), rng.dirichlet([1, 2, 2], n)
    built = np.column_stack([d * (1 - eq - au)[:, None], au, e * eq[:, None]])
    out = [built[(built <= CAPS).all(1)][:N_CAND // 2]]
    while sum(map(len, out)) < N_CAND:
        alpha = np.exp(rng.uniform(-2.0, 1.2, (4000, 7)))
        w = rng.standard_gamma(alpha) + 1e-12
        w /= w.sum(1, keepdims=True)
        out.append(w[(w <= CAPS).all(1)])
    return np.vstack(out)[:N_CAND].astype(np.float32)


def cvar(x, q=0.05):
    """Average loss across the worst 5% of futures (positive = loss). x is [cands, paths]."""
    k = int(x.shape[1] * q)
    return -np.partition(x, k, axis=1)[:, :k].mean(1)


GAMMAS = np.geomspace(1.05, 12, 12)               # risk aversion: ~1 bold, ~3 balanced, 12 very careful


def score_candidates(cands, paths):
    """For every candidate: certainty-equivalent growth by gamma and tail loss by horizon."""
    flat = np.log1p(np.stack([cands @ paths[:, y].T for y in range(MAX_YEARS)]))  # [year,cand,path]
    one_year = cvar(np.expm1(flat[0]))
    ce, tail, cum = [], [], np.zeros(flat.shape[1:])
    for y in range(MAX_YEARS):
        cum += flat[y]
        tail.append(cvar(np.expm1(cum - (y + 1) * np.log1p(INFLATION))))        # loss of buying power
    # Years are independent draws, so 8 of the 30 (24,000 market years) estimate this well.
    years = flat[:8].transpose(1, 0, 2).reshape(len(cands), -1)
    for g in GAMMAS:
        ce.append(np.log(np.exp((1 - g) * years).mean(1, dtype=np.float64)) / (1 - g))
    return np.array(ce), np.array(tail), one_year


# Investor features, all scaled 0..1. Must match features() in src/engine/allocator.ts
FEATURES = ["age", "years", "risk", "stability", "cushion"]


def sample_profiles(n):
    p = rng.random((n, 5))
    p[:, 1] = p[:, 1] ** 1.5                      # more examples at short horizons, where it matters
    return p


def teacher(profiles, cands, table):
    ce, tail, one_year = table
    concentration = (cands ** 2).sum(1)
    targets, utilities = [], []
    for age, years, risk, stability, cushion in profiles:
        horizon = 1 + years * (MAX_YEARS - 1)
        capacity = 0.45 * stability + 0.35 * cushion + 0.20 * (1 - age)   # can they absorb a loss?
        nerve = 0.7 * risk + 0.3 * min(risk, capacity)                    # do they want to?
        patience = 0.15 + 0.85 * min(1, horizon / 15)   # little time left means little room to wait
        gamma = 12 * 0.09 ** ((nerve * patience) ** 0.6)
        gi = np.clip(np.searchsorted(GAMMAS, gamma) - 1, 0, len(GAMMAS) - 2)
        t = (gamma - GAMMAS[gi]) / (GAMMAS[gi + 1] - GAMMAS[gi])
        u = ce[gi] * (1 - t) + ce[gi + 1] * t
        lo = min(int(horizon) - 1, MAX_YEARS - 2)
        ft = horizon - 1 - lo
        end_loss = tail[lo] * (1 - ft) + tail[lo + 1] * ft
        u = u - 0.5 * np.maximum(0, end_loss - (0.02 + 0.22 * capacity * (0.4 + 0.6 * risk)))
        u = u - 0.3 * np.maximum(0, one_year - (0.03 + 0.37 * risk))
        u = u - 0.004 * concentration
        top = np.argpartition(u, -40)[-40:]       # blend near-equal winners so advice is smooth
        w = np.zeros(len(u))
        w[top] = np.exp((u[top] - u.max()) / 0.0004)
        targets.append((w / w.sum()) @ cands)
        utilities.append(u)
    return np.array(targets), np.array(utilities)


def tidy(raw):
    w = np.maximum(raw, 0)
    return w / w.sum(1, keepdims=True)


def regret(weights, profiles, cands, utilities):
    """Teacher score given up (0 = as suitable as the best mix), from the nearest candidates."""
    d = ((weights[:, None, :] - cands[None]) ** 2).sum(-1)
    near = np.argsort(d, axis=1)[:, :5]
    got = np.take_along_axis(utilities, near, 1).mean(1)
    return utilities.max(1) - got


def main():
    t0 = time.time()
    key = hashlib.sha256(Path(__file__).read_text("utf8").split("def tidy")[0].encode()).hexdigest()
    if CACHE.exists() and "--fresh" not in sys.argv and str((d := np.load(CACHE))["key"]) == key:
        X, Y, Xt, Yt, Ut, cands = (d[k] for k in ("X", "Y", "Xt", "Yt", "Ut", "cands"))
    else:
        paths, cands = market_paths(), candidates()
        table = score_candidates(cands, paths)
        print(f"simulated in {time.time() - t0:.0f}s", flush=True)
        X = sample_profiles(14000)
        Y, _ = teacher(X, cands, table)
        Xt = sample_profiles(1500)                # held out: never seen in training
        Yt, Ut = teacher(Xt, cands, table)
        CACHE.parent.mkdir(exist_ok=True)
        np.savez(CACHE, key=key, X=X, Y=Y, Xt=Xt, Yt=Yt, Ut=Ut, cands=cands)
    print(f"teacher ready in {time.time() - t0:.0f}s", flush=True)

    net = MLPRegressor(hidden_layer_sizes=(32, 32), activation="tanh", alpha=1e-5, learning_rate_init=3e-3,
                       max_iter=600, early_stopping=True, n_iter_no_change=30, random_state=7)
    net.fit(X, Y)
    linear = LinearRegression().fit(X, Y)

    ages = 18 + Xt[:, 0] * 62
    eq = np.clip(100 - ages, 0, 100) / 100
    rule = np.zeros_like(Yt)
    rule[:, 4], rule[:, 1] = eq, 1 - eq

    metrics = {"train_profiles": len(X), "holdout_profiles": len(Xt), "candidate_mixes": len(cands),
               "market_futures": N_PATHS, "models": {}}
    for name, w in {"neural_net": tidy(net.predict(Xt)), "linear": tidy(linear.predict(Xt)),
                    "100_minus_age_rule": rule}.items():
        moved = 50 * np.abs(w - Yt).sum(1)
        g = regret(w, Xt, cands, Ut)
        metrics["models"][name] = {
            "avg_pct_of_money_misplaced": round(float(moved.mean()), 2),
            "p95_pct_of_money_misplaced": round(float(np.percentile(moved, 95)), 2),
            "avg_suitability_gap": round(float(g.mean() * 100), 3)}
    print(json.dumps(metrics, indent=2))

    for label, p in {"cautious 1y": [.3, 0, .1, .5, .5], "house 4y": [.2, .1, .5, .8, .6],
                     "young 25y bold": [.1, .83, .95, .8, 1], "mid 10y": [.35, .31, .5, .7, 1],
                     "retired 12y careful": [.8, .38, .2, .3, 1]}.items():
        print(f"{label:22}", " ".join(f"{c}={v:.0f}" for c, v in zip(CLASSES, tidy(net.predict([p]))[0] * 100)))

    probe = X[:5]
    model = {
        "classes": CLASSES, "features": FEATURES,
        "layers": [{"w": np.round(w.T, 5).tolist(), "b": np.round(b, 5).tolist()}
                   for w, b in zip(net.coefs_, net.intercepts_)],
        "market": {"mean": MEAN.tolist(), "vol": VOL.tolist(),
                   "chol": np.round(np.linalg.cholesky(CORR), 5).tolist(),
                   "crashP": CRASH_P, "crash": CRASH.tolist(), "inflation": INFLATION},
        "check": {"x": probe.tolist(), "y": tidy(net.predict(probe)).tolist()},
    }
    (ROOT / "src/data/model.json").write_text(json.dumps(model))
    (ROOT / "ml/metrics.json").write_text(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
