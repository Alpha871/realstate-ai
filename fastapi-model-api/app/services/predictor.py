from fastapi import HTTPException
from .model_loader import load_model
import pandas as pd
import numpy as np


model, preprocessor, freq_maps = load_model()


def make_prediction(input_data):

    try:

        if input_data is None:
            raise ValueError("Input data is None")

        input_data = input_data.dict()

        data = pd.DataFrame([input_data])

        for col, freq_map in freq_maps.items():
            if col in data.columns:
                default_freq = float(freq_map.median())
                data[col +
                     '_freq'] = data[col].map(freq_map).fillna(default_freq).astype(float)
                data = data.drop(columns=[col])

        print("After frequency encoding:")
        print(data.head())

        data['HasParking'] = data['HasParking'].astype(int)
        data['Elevator'] = data['Elevator'].astype(int)

        numeric_cols = ['ConstructionYear', 'TotalArea',
                        'TotalRooms', 'LivingArea', 'NumberOfBathrooms']
        for col in numeric_cols:
            if col in data.columns:
                data[col] = data[col].astype(float)

        processed_data = preprocessor.transform(data)

        # Make prediction
        prediction = model.predict(processed_data)

        return prediction

    except Exception as e:
        print(f"Error during prediction: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
