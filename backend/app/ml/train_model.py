import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import os
from datetime import datetime, timedelta
import random

def generate_synthetic_data(num_samples=10000):
    "Generate synthetic queue data for training."
    np.random.seed(42)
    random.seed(42)
    
    data = []
    
    for _ in range(num_samples):
        # Time features
        hour = random.randint(8, 19)
        day_of_week = random.randint(0, 6) # 0=Monday, 6=Sunday
        month = random.randint(1, 12)
        
        # Binary features
        is_holiday = 1 if random.random() < 0.05 else 0
        is_month_start = 1 if random.random() < 0.1 else 0
        is_month_end = 1 if random.random() < 0.1 else 0
        
        # Institution / Service features
        service_category = random.randint(1, 6)
        institution_avg_service_time = random.choice([5, 10, 15, 20, 25, 30])
        current_queue_length = random.randint(0, 50)
        
        historical_avg_wait = institution_avg_service_time * (current_queue_length + 1) * 0.8 # Some base correlation
        
        # Calculate target wait time based on realistic patterns
        base_wait = institution_avg_service_time * current_queue_length
        
        # Multipliers
        multiplier = 1.0
        
        # Peak hours (10 AM - 1 PM) and (4 PM - 6 PM)
        if 10 <= hour <= 13 or 16 <= hour <= 18:
            multiplier *= 1.5
            
        # Busy days (Mon=0, Fri=4)
        if day_of_week in [0, 4]:
            multiplier *= 1.3
        # Weekend
        elif day_of_week in [5, 6]:
            multiplier *= 0.7 # Less busy unless specific places, but keeping it simple
            
        if is_holiday:
            multiplier *= 1.4
            
        if is_month_start or is_month_end:
            multiplier *= 1.2
            
        # Add some noise
        noise = random.uniform(0.8, 1.2)
        
        wait_time_minutes = int(base_wait * multiplier * noise)
        # Ensure minimum wait time
        wait_time_minutes = max(wait_time_minutes, institution_avg_service_time)
        
        data.append({
            'hour_of_day': hour,
            'day_of_week': day_of_week,
            'month': month,
            'is_holiday': is_holiday,
            'is_month_start': is_month_start,
            'is_month_end': is_month_end,
            'institution_avg_service_time': institution_avg_service_time,
            'current_queue_length': current_queue_length,
            'historical_avg_wait_for_slot': historical_avg_wait,
            'service_category_encoded': service_category,
            'wait_time_minutes': wait_time_minutes
        })
        
    df = pd.DataFrame(data)
    
    # Generate labels for recommendation classifier
    # 'best': < 15, 'good': 15-30, 'busy': 30-60, 'peak': > 60
    def categorize_wait(wait):
        if wait < 15: return 0 # best
        elif wait < 30: return 1 # good
        elif wait < 60: return 2 # busy
        else: return 3 # peak
        
    df['recommendation_class'] = df['wait_time_minutes'].apply(categorize_wait)
    
    # Save to CSV
    os.makedirs(os.path.dirname(__file__) + '/data', exist_ok=True)
    df.to_csv(os.path.dirname(__file__) + '/data/queue_data.csv', index=False)
    
    return df

def train():
    print("Generating synthetic data...")
    df = generate_synthetic_data(15000)
    
    # Features & Targets
    features = ['hour_of_day', 'day_of_week', 'month', 'is_holiday', 'is_month_start', 
                'is_month_end', 'institution_avg_service_time', 'current_queue_length', 
                'historical_avg_wait_for_slot', 'service_category_encoded']
    
    X = df[features]
    y_reg = df['wait_time_minutes']
    y_clf = df['recommendation_class']
    
    # Split
    X_train, X_test, y_reg_train, y_reg_test, y_clf_train, y_clf_test = train_test_split(
        X, y_reg, y_clf, test_size=0.2, random_state=42
    )
    
    print("Training Regression model...")
    regressor = RandomForestRegressor(n_estimators=100, random_state=42)
    regressor.fit(X_train, y_reg_train)
    
    # Evaluate Regression
    reg_preds = regressor.predict(X_test)
    print(f"Regressor MAE: {mean_absolute_error(y_reg_test, reg_preds):.2f}")
    print(f"Regressor RMSE: {np.sqrt(mean_squared_error(y_reg_test, reg_preds)):.2f}")
    print(f"Regressor R2: {r2_score(y_reg_test, reg_preds):.2f}")
    
    print("Training Classification model...")
    classifier = RandomForestClassifier(n_estimators=100, random_state=42)
    classifier.fit(X_train, y_clf_train)
    
    # Evaluate Classifier
    clf_acc = classifier.score(X_test, y_clf_test)
    print(f"Classifier Accuracy: {clf_acc:.2f}")
    
    # Save models
    os.makedirs(os.path.dirname(__file__) + '/models', exist_ok=True)
    joblib.dump(regressor, os.path.dirname(__file__) + '/models/wait_time_regressor.pkl')
    joblib.dump(classifier, os.path.dirname(__file__) + '/models/slot_classifier.pkl')
    print("Models saved successfully.")

if __name__ == '__main__':
    train()
