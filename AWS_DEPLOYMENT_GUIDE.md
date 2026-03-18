# ☁️ AWS Deployment Guide - Hope Platform

To get your project running on AWS, follow these steps exactly.

## 1️⃣ Set up AWS Credentials
You need a fresh set of Access Keys.
1. Log in to [AWS Management Console](https://console.aws.amazon.com/).
2. Go to **IAM** -> **Users**.
3. Create a new user (e.g., `hope-deployer`) or use an existing one.
4. Attach the policy: `AdministratorAccess`.
5. Go to the **Security credentials** tab.
6. Click **Create access key** (choose "Command Line Interface (CLI)").
7. **Copy the Access Key ID and Secret Access Key**.

## 2️⃣ Configure your PC
Open your terminal (PowerShell or CMD) and run:
```bash
aws configure
```
- **Access Key ID**: Paste from Step 1.
- **Secret Access Key**: Paste from Step 1.
- **Default region name**: `us-east-1`
- **Default output format**: `json`

## 3️⃣ Prepare the Terraform Storage
Terraform needs an S3 bucket to save its state.
1. Go to the **S3 Console**.
2. Create a bucket named: **`hope-terraform-state`**
3. Ensure it is in the **`us-east-1`** region.
*(This must match the name on line 16 of `infra/main.tf`)*

## 4️⃣ Fill in your Secrets
Create a file named `infra/terraform.tfvars` and paste this (replace with your real keys):
```hcl
secret_key           = "generate-a-random-string-here"
razorpay_key_id      = "rzp_test_..."
razorpay_key_secret  = "..."
aws_access_key_id    = "..."
aws_secret_access_key = "..."
domain_name          = "yourdomain.com" # If you have one, else leave default
```

## 5️⃣ Launch!
Now run the `.bat` file again:
1. Run `scripts\run_project.bat`.
2. When it asks `Do you want to run Terraform infrastructure setup? (Y/N)`, type **`Y`**.

---
> [!IMPORTANT]
> Infrastructure deployment can take **10-15 minutes** (RDS and ECS take the longest).
