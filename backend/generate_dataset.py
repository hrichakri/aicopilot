import pandas as pd
import numpy as np

# Generate synthetic training data for CSC application rejection prediction
np.random.seed(42)

# Number of samples
n_samples = 1000

# Generate features
data = {
    'age': np.random.randint(18, 80, n_samples),
    'missing_documents': np.random.randint(0, 5, n_samples),
    'invalid_aadhaar': np.random.choice([0, 1], n_samples, p=[0.7, 0.3]),
    'invalid_phone': np.random.choice([0, 1], n_samples, p=[0.8, 0.2]),
    'incomplete_address': np.random.choice([0, 1], n_samples, p=[0.75, 0.25]),
    'service_type_pension': np.random.choice([0, 1], n_samples, p=[0.7, 0.3]),
    'service_type_ration_card': np.random.choice([0, 1], n_samples, p=[0.7, 0.3]),
    'service_type_driving_license': np.random.choice([0, 1], n_samples, p=[0.7, 0.3]),
}

df = pd.DataFrame(data)

# Generate rejection labels based on rules
def calculate_rejection(row):
    score = 0
    
    # Age-based rejection (pension requires 60+)
    if row['service_type_pension'] == 1 and row['age'] < 60:
        score += 40
    
    # Missing documents
    score += row['missing_documents'] * 15
    
    # Invalid Aadhaar
    if row['invalid_aadhaar'] == 1:
        score += 25
    
    # Invalid phone
    if row['invalid_phone'] == 1:
        score += 15
    
    # Incomplete address
    if row['incomplete_address'] == 1:
        score += 10
    
    # Add some randomness
    score += np.random.randint(-10, 10)
    
    # Reject if score > 50
    return 1 if score > 50 else 0

df['rejected'] = df.apply(calculate_rejection, axis=1)

# Save dataset
df.to_csv('training_data.csv', index=False)

print("Training dataset created successfully!")
print(f"Total samples: {len(df)}")
print(f"Rejected: {df['rejected'].sum()} ({df['rejected'].sum()/len(df)*100:.1f}%)")
print(f"Approved: {(1-df['rejected']).sum()} ({(1-df['rejected']).sum()/len(df)*100:.1f}%)")
print("\nFirst 10 rows:")
print(df.head(10))
print("\nDataset saved to: training_data.csv")
