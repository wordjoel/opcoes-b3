from scripts.seed_assets import load_tickers
import os, tempfile

def test_load_tickers_dedup():
    content = "ticker\nPETR4\nVALE3\nPETR4\n"
    with tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False, encoding="utf-8") as f:
        f.write(content)
        path = f.name
    try:
        assert load_tickers(path) == ["PETR4", "VALE3"]
    finally:
        os.remove(path)
