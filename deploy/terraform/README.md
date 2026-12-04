# AWS Terraform deployment

This repository demonstrates the two-tier DermaLens deployment: a React/Vite
site in a private S3 bucket served by CloudFront, and a Flask API running as an
ECS Fargate service behind an Application Load Balancer. The API container
includes the TensorFlow model. Terraform manages the VPC, ECS, ECR, load
balancer, CloudFront, S3, IAM, Secrets Manager, and CloudWatch resources.

The AWS demo stack has been destroyed to avoid ongoing costs. See
[`../../docs/dermalens-demo.mp4`](../../docs/dermalens-demo.mp4) and the
screenshots in `../../docs/images/` for evidence of the deployment. This
repository contains the same application source as the [main DermaLens app
repository](https://github.com/syedabrar-dev/rosacea-app), plus the AWS
container and Terraform deployment work.

## Design decisions and improvements

- **Fargate:** I chose Fargate over EC2 to avoid maintaining VM hosts, and over
  Lambda because this is a long-running Flask service that loads a TensorFlow
  model and accepts image uploads. Fargate keeps the service straightforward,
  at a higher cost while it runs continuously.
- **SQLite and RDS:** SQLite kept the demonstration small, but the database
  file lives on temporary ECS task storage and can be lost when the task is
  replaced. A future version should move account data to RDS PostgreSQL and
  add migrations. RDS was intentionally left out of this Tier 2 project.
- **Terraform state:** State was local for this individual demo. For team use,
  I would use private, encrypted, versioned S3 state with native locking
  (`use_lockfile = true`) and tightly limited access. State may contain
  sensitive values, so it must never be committed.
- **Rough cost:** Using published `ap-southeast-2` rates and 730 hours/month,
  the 1-vCPU/4-GiB Fargate task is about $51, the ALB base hourly charge about
  $18, and three public IPv4 addresses about $11: a baseline near
  **US$80/month**. This excludes ALB capacity units, CloudFront transfer,
  S3/ECR storage, CloudWatch logs, tax, or extra traffic. The demo is currently
  destroyed. Rates change; this is an estimate, not a quote. Check the [AWS
  Pricing Calculator](https://calculator.aws/) before redeploying. See
  [Fargate](https://aws.amazon.com/fargate/pricing/), [load balancer
  pricing](https://aws.amazon.com/elasticloadbalancing/pricing/), and [VPC
  public IPv4 pricing](https://aws.amazon.com/vpc/pricing/).

## Security notes

The ALB security group permits HTTP only from AWS's managed CloudFront
origin-facing prefix list. This is narrower than allowing every IPv4 address,
but the list covers CloudFront origin traffic generally and does not identify
this specific distribution. The browser-to-CloudFront connection uses HTTPS;
the CloudFront-to-ALB origin connection is still HTTP, so sign-in and API data
are not encrypted on that hop. A production deployment should use a custom
domain and regional ACM certificate for HTTPS to the ALB, and add a private
origin verification header. The architecture note documents this remaining
limitation.

## Deploy

Deployment creates billable AWS resources. Review Terraform plans before
applying. Never commit `.env`, AWS credentials, Terraform state, or
`terraform.tfvars`.

### Prerequisites

- AWS CLI configured for the target account and region.
- Terraform 1.6 or later.
- Docker Desktop and Node.js/npm.
- A trained `backend/skin_disease_model.keras` and matching
  `backend/class_names.json`.

### Provision and publish

From the repository root, create the ECR repository first:

```bash
cd deploy/terraform
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform plan -target=aws_ecr_repository.api
terraform apply -target=aws_ecr_repository.api
```

Build and push the API image for the Linux x86_64 Fargate task:

```bash
cd ../..
AWS_REGION="$(cd deploy/terraform && terraform output -raw aws_region)"
ECR_URL="$(cd deploy/terraform && terraform output -raw ecr_repository_url)"
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"
docker buildx build --platform linux/amd64 --provenance=false -t "$ECR_URL:latest" --push backend
```

Then create the remaining resources and publish the frontend:

```bash
cd deploy/terraform
terraform plan
terraform apply
cd ../..
bash deploy/deploy-frontend.sh
```

Get the site address with `terraform output website_url`. CloudFront may take
several minutes to finish deploying.

### Tear down

Back up anything you need, then run `terraform destroy` from
`deploy/terraform`. This deletes the AWS resources; SQLite data on the task is
not preserved. CloudFront deletion may take several minutes.
