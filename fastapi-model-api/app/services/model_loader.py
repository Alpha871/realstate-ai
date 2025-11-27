import joblib
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent.parent

print('-----------', BASE_DIR)

model_path = BASE_DIR / "model_artifacts/best_random_forest_model.pkl"
preprocessor_path = BASE_DIR / "model_artifacts/preprocessor.pkl"
freq_maps_path = BASE_DIR / "model_artifacts/freq_maps.pkl"


def load_model():
    if model_path.exists():
        model = joblib.load(model_path)
        preprocessor = joblib.load(preprocessor_path)
        freq_maps = joblib.load(freq_maps_path)

        return model, preprocessor, freq_maps

    else:
        raise FileNotFoundError(f"Model file not found at {model_path}")
