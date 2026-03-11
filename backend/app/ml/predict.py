import joblib
import os
import numpy as np

# Load models on initialization
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REGRESSOR_PATH = os.path.join(BASE_DIR, 'models', 'wait_time_regressor.pkl')
CLASSIFIER_PATH = os.path.join(BASE_DIR, 'models', 'slot_classifier.pkl')

regressor = None
classifier = None

def load_models():
    global regressor, classifier
    if os.path.exists(REGRESSOR_PATH):
        regressor = joblib.load(REGRESSOR_PATH)
    if os.path.exists(CLASSIFIER_PATH):
        classifier = joblib.load(CLASSIFIER_PATH)

def predict_wait_time(features: dict) -> int:
    """
    Predict wait time given feature dict.
    """
    if regressor is None:
        load_models()
    
    if regressor is None:
        # Fallback heuristic if mode not trained
        return 15

    feature_array = np.array([[
        features.get('hour_of_day', 10),
        features.get('day_of_week', 0),
        features.get('month', 1),
        features.get('is_holiday', 0),
        features.get('is_month_start', 0),
        features.get('is_month_end', 0),
        features.get('institution_avg_service_time', 15),
        features.get('current_queue_length', 5),
        features.get('historical_avg_wait_for_slot', 15),
        features.get('service_category_encoded', 1)
    ]])
    
    pred = regressor.predict(feature_array)
    return int(max(0, pred[0]))

def categorize_wait_time(wait_time: int) -> str:
    if wait_time < 15: return 'best'
    elif wait_time < 30: return 'good'
    elif wait_time < 60: return 'busy'
    else: return 'peak'

def recommend_slots(slots_data: list) -> list:
    """
    Predict wait times and categories for multiple slots.
    `slots_data` is a list of feature dictionaries.
    """
    if regressor is None:
        load_models()
        
    results = []
    for slot in slots_data:
        wait = predict_wait_time(slot)
        # We can either use the classifier, or just the regressor's output manually categorized
        rec = categorize_wait_time(wait)
        
        results.append({
            "slot_id": slot.get("slot_id"),
            "start_time": slot.get("start_time"),
            "predicted_wait_minutes": wait,
            "recommendation": rec
        })
        
    return sorted(results, key=lambda x: x['predicted_wait_minutes'])
