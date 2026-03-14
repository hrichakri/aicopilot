import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import joblib
import json

def train_rejection_model():
    """Train logistic regression model for rejection prediction"""
    
    print("=" * 60)
    print("Training AI Rejection Prediction Model")
    print("=" * 60)
    
    # Load dataset
    print("\n1. Loading training data...")
    try:
        df = pd.read_csv('training_data.csv')
        print(f"   ✓ Loaded {len(df)} samples")
    except FileNotFoundError:
        print("   ✗ training_data.csv not found!")
        print("   Run: python generate_dataset.py")
        return
    
    # Prepare features and target
    print("\n2. Preparing features...")
    feature_columns = [
        'age', 
        'missing_documents', 
        'invalid_aadhaar', 
        'invalid_phone',
        'incomplete_address',
        'service_type_pension',
        'service_type_ration_card',
        'service_type_driving_license'
    ]
    
    X = df[feature_columns]
    y = df['rejected']
    
    print(f"   ✓ Features: {len(feature_columns)}")
    print(f"   ✓ Samples: {len(X)}")
    
    # Split data
    print("\n3. Splitting data...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"   ✓ Training set: {len(X_train)} samples")
    print(f"   ✓ Test set: {len(X_test)} samples")
    
    # Train model
    print("\n4. Training Logistic Regression model...")
    model = LogisticRegression(
        random_state=42,
        max_iter=1000,
        class_weight='balanced'
    )
    model.fit(X_train, y_train)
    print("   ✓ Model trained successfully")
    
    # Evaluate model
    print("\n5. Evaluating model...")
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"   ✓ Accuracy: {accuracy:.2%}")
    print("\n   Classification Report:")
    print(classification_report(y_test, y_pred, target_names=['Approved', 'Rejected']))
    
    print("\n   Confusion Matrix:")
    cm = confusion_matrix(y_test, y_test)
    print(f"   True Negatives: {cm[0][0]}, False Positives: {cm[0][1]}")
    print(f"   False Negatives: {cm[1][0]}, True Positives: {cm[1][1]}")
    
    # Feature importance
    print("\n6. Feature Importance:")
    feature_importance = pd.DataFrame({
        'feature': feature_columns,
        'coefficient': model.coef_[0]
    }).sort_values('coefficient', ascending=False)
    
    for idx, row in feature_importance.iterrows():
        print(f"   {row['feature']:30s}: {row['coefficient']:+.4f}")
    
    # Save model
    print("\n7. Saving model...")
    joblib.dump(model, 'rejection_model.pkl')
    print("   ✓ Model saved to: rejection_model.pkl")
    
    # Save feature names
    model_info = {
        'feature_columns': feature_columns,
        'accuracy': float(accuracy),
        'training_samples': len(X_train),
        'test_samples': len(X_test)
    }
    
    with open('model_info.json', 'w') as f:
        json.dump(model_info, f, indent=2)
    print("   ✓ Model info saved to: model_info.json")
    
    # Test prediction
    print("\n8. Testing prediction...")
    test_sample = X_test.iloc[0:1]
    prediction = model.predict(test_sample)[0]
    probability = model.predict_proba(test_sample)[0]
    
    print(f"   Sample features: {test_sample.values[0]}")
    print(f"   Prediction: {'Rejected' if prediction == 1 else 'Approved'}")
    print(f"   Probability: Approved={probability[0]:.2%}, Rejected={probability[1]:.2%}")
    
    print("\n" + "=" * 60)
    print("✓ Model training completed successfully!")
    print("=" * 60)
    
    return model, feature_columns

if __name__ == "__main__":
    train_rejection_model()
