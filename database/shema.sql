CREATE DATABASE billing_app;
USE billing_app;

CREATE TABLE patients (
    id INT IDENTITY(1,1) PRIMARY KEY,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    dob DATE

);

CREATE TABLE billing_records (
    id INT IDENTITY(1,1) PRIMARY KEY,
    patient_id INT,
    procedure_code VARCHAR(50),
    amount DECIMAL(10, 2),
    status VARCHAR(20),
    insurance_provider VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id)
);
