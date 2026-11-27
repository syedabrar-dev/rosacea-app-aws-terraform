# AWS deployment

This two-tier Terraform setup uses a private S3 bucket and CloudFront for the
React app, with CloudFront path routing to an ECS Fargate Flask API. The API
uses the app's SQLite database inside its running task. The model is bundled
into the API image; dataset images are not needed at runtime.

**Demo data note:** SQLite is stored in the ECS task's temporary filesystem.
Accounts work while that task is running, but will be lost if ECS replaces the
task (for example during a deployment or recovery). Persistent accounts require
a persistent database or file store, which is intentionally excluded from this
Tier 2 setup.

## Before starting

- Install Terraform, Docker Desktop, and the AWS CLI.
- Create an AWS account and configure the AWS CLI using your own IAM Identity
  Center or IAM credentials. Never paste AWS keys into this repository.
- Confirm the AWS account and region before creating resources. Fargate, the
  load balancer, CloudFront, and storage can incur charges.
- Terraform stores the generated session secret in the local state. Keep that
  state private.

## Deploy

Run the commands from the repository root. First, initialize Terraform and
create only the ECR repository so Docker has a registry to push to:

```bash
cd deploy/terraform
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform plan -target=aws_ecr_repository.api
terraform apply -target=aws_ecr_repository.api
```

Build and push the backend image (for the Linux x86_64 Fargate tasks):

```bash
cd ../..
AWS_REGION="$(cd deploy/terraform && terraform output -raw aws_region)"
ECR_URL="$(cd deploy/terraform && terraform output -raw ecr_repository_url)"
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"
docker buildx build --platform linux/amd64 --provenance=false -t "$ECR_URL:latest" --push backend
```

Review the full plan, then create the remaining AWS resources:

```bash
cd deploy/terraform
terraform plan
terraform apply
```

When Terraform finishes, publish the frontend from the project root:

```bash
cd ../..
bash deploy/deploy-frontend.sh
```

Open the `website_url` Terraform output. CloudFront distributions can take
several minutes to become available.

## Update after code changes

Push a newly tagged backend image to ECR, then run `terraform apply` if the
image tag changed. For frontend-only changes, run `bash deploy/deploy-frontend.sh`.

## Delete the demo

From `deploy/terraform`, run `terraform destroy` after backing up any data you
need. This removes the AWS resources. Accounts in the ECS task will also be
lost. Terraform state can contain generated credentials; do not commit it or
share it publicly.
