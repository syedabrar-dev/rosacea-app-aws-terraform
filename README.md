<p align="center">
  <img src="docs/dermalens-mark.svg" alt="DermaLens logo" width="104" />
</p>

<h1 align="center">DermaLens — AI Skin Screening on AWS</h1>

<p align="center">
  A full-stack skin image screening prototype, packaged with Docker and deployed to AWS using Terraform.
</p>

<p align="center">
  <img alt="Terraform" src="https://img.shields.io/badge/Terraform-IaC-7B42BC?logo=terraform&logoColor=white" />
  <img alt="AWS" src="https://img.shields.io/badge/AWS-ap--southeast--2-232F3E?logo=amazonaws&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=111" />
  <img alt="Flask" src="https://img.shields.io/badge/API-Flask-000000?logo=flask&logoColor=white" />
  <img alt="TensorFlow" src="https://img.shields.io/badge/Model-TensorFlow-FF6F00?logo=tensorflow&logoColor=white" />
</p>

## AWS infrastructure project

This repository demonstrates how I packaged and deployed DermaLens to AWS with Docker and Terraform. It contains the same React/Vite frontend and Flask/TensorFlow API as the [main application repository](https://github.com/syedabrar-dev/rosacea-app), plus the AWS infrastructure, deployment scripts, design notes, and deployment evidence. Its cloud focus is VPC networking, ECS Fargate, an Application Load Balancer, private S3/CloudFront hosting, ECR, IAM, Secrets Manager, and CloudWatch Logs.

## Demo

- **Live demo:** Taken down to avoid ongoing AWS costs. The project is available to run locally using the instructions below.
- **Video walkthrough:** [Watch the DermaLens demo](docs/dermalens-demo.mp4)
- **Deployment evidence:** The screenshots below record the running ECS task and healthy load balancer target from the completed demo.

## Application screenshots

The screenshots below show the AWS deployment and service health.

<p align="center">
  <img src="docs/images/ecs-cluster-service.jpg" alt="ECS cluster showing the active DermaLens API service" width="100%" />
</p>
<p align="center"><em>ECS cluster with the DermaLens API service running.</em></p>

<p align="center">
  <img src="docs/images/ecs-service-health.jpg" alt="ECS service health showing a healthy load balancer target" width="100%" />
</p>
<p align="center"><em>Service health and healthy load balancer target.</em></p>

<p align="center">
  <img src="docs/images/ecs-running-task.jpg" alt="ECS service with one healthy running task" width="100%" />
</p>
<p align="center"><em>Running Fargate task for the Flask API.</em></p>

<p align="center">
  <img src="docs/images/ec2-dashboard.jpg" alt="AWS EC2 dashboard for the deployment region" width="100%" />
</p>
<p align="center"><em>AWS regional resource dashboard.</em></p>

<p align="center">
  <img src="docs/images/alb-target-health.jpg" alt="Application Load Balancer target group showing one healthy API target" width="100%" />
</p>
<p align="center"><em>Application Load Balancer target group with one healthy API target.</em></p>

## Features

- React/Vite frontend with image upload and camera capture.
- Flask API for image predictions, account routes, health checks, and an optional chatbot endpoint.
- TensorFlow/Keras classifier for acne, eczema, and rosacea.
- Dockerized API image published to Amazon ECR.
- Terraform-managed CloudFront, private S3 hosting, ECS Fargate, Application Load Balancer, networking, IAM, Secrets Manager, and CloudWatch Logs.
- CloudFront path routing serves the frontend and forwards API requests through the load balancer.

## System architecture

```mermaid
flowchart LR
  U[Browser] -->|HTTPS| CF[CloudFront]
  CF -->|Static assets via OAC| S3[Private S3 bucket]
  CF -->|API paths| ALB[Application Load Balancer]
  subgraph AWS[AWS ap-southeast-2]
    ALB -->|HTTP :5000| ECS[ECS Fargate · Flask API]
    ECR[Amazon ECR] --> ECS
    ECS --> DB[(SQLite on task storage)]
    ECS --> SM[Secrets Manager]
    ECS --> CW[CloudWatch Logs]
  end
```

See [the architecture notes](docs/aws-architecture.md) for component details, security limitations, design trade-offs, and a rough cost estimate.

## What this repository adds beyond the application repository

- A Docker image and Amazon ECR publishing path for the Flask/TensorFlow API.
- Terraform for the AWS network, ECS Fargate service, load balancer, IAM roles, Secrets Manager, CloudWatch, and frontend hosting.
- CloudFront routing for the private S3 frontend and API paths, plus deployment and teardown instructions.
- Screenshots and a video walkthrough from the deployed demo.

GitHub's language summary may show JavaScript because this repository includes the shared frontend source. The infrastructure focus is the Terraform in `deploy/terraform/`.

## Design decisions and what I would improve

- **Why Fargate:** It runs the long-lived Flask service and TensorFlow model without maintaining EC2 hosts. Lambda could reduce idle cost, but would require changing the service and handling model startup and image-processing limits. Fargate is simpler to operate for this prototype, with a higher cost while it stays running.
- **Why no RDS in this demo:** SQLite kept the demonstration small, but its file is on temporary ECS task storage. I would move accounts to RDS PostgreSQL and add schema migrations before using the service for durable user data. RDS was intentionally excluded from this Tier 2 demo.
- **Terraform state:** The demo used local state. I would use a private, encrypted, versioned S3 backend with native state locking (`use_lockfile = true`) and narrowly scoped access for collaboration. State can contain sensitive values, so it must stay out of Git.
- **Cost:** Using published `ap-southeast-2` rates and 730 hours/month, the 1-vCPU/4-GiB Fargate task is about $51, the ALB base hourly charge about $18, and three public IPv4 addresses about $11: a rough baseline near **US$80/month**. This excludes ALB capacity units, CloudFront transfer, S3/ECR storage, CloudWatch logs, tax, or extra traffic. The stack is currently destroyed. Rates change; this is an estimate, not a quote. Recalculate in the [AWS Pricing Calculator](https://calculator.aws/) before redeploying. See [Fargate](https://aws.amazon.com/fargate/pricing/), [load balancer](https://aws.amazon.com/elasticloadbalancing/pricing/), and [VPC public IPv4 pricing](https://aws.amazon.com/vpc/pricing/).

## Security notes

The ALB security group accepts HTTP only from AWS's managed CloudFront origin-facing prefix list instead of every public IPv4 address. The list covers CloudFront origin traffic generally; it does not identify this specific distribution. Viewer traffic to CloudFront is HTTPS, while the CloudFront-to-ALB origin connection is still HTTP. That leaves sign-in and API data unencrypted on that hop. Before production use, I would configure a custom domain and regional ACM certificate for HTTPS to the ALB, then add a private origin verification header.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 18, Vite, JavaScript |
| API | Python, Flask, Flask-SQLAlchemy |
| Machine learning | TensorFlow/Keras, MobileNetV2, NumPy, scikit-learn |
| Containerization | Docker |
| Infrastructure | Terraform, AWS VPC, security groups, IAM |
| AWS runtime and delivery | Amazon ECS Fargate, ECR, Application Load Balancer, S3, CloudFront |
| Operations and configuration | Secrets Manager, CloudWatch Logs |

## Model performance and evaluation

The tracked evaluation report records results on a held-out test set of 395 images. The reported overall accuracy is **93.16%**. Per-class F1 scores are shown below.

| Class | Precision | Recall | F1 score | Test images |
| --- | ---: | ---: | ---: | ---: |
| Acne | 0.88 | 0.96 | 0.92 | 129 |
| Eczema | 0.99 | 0.97 | 0.98 | 126 |
| Rosacea | 0.93 | 0.87 | 0.90 | 140 |
| **Overall accuracy** |  |  | **93.16%** | **395** |

These metrics describe this model and test split only. They do not establish clinical accuracy or suitability for medical decisions. The source evaluation is tracked in [`backend/metrics.json`](backend/metrics.json).

## Installation instructions

### Run the application locally

Prerequisites: Python 3.10 or 3.11, Node.js, and npm. TensorFlow 2.15 is pinned in the backend requirements.

1. Start the API:

   ```bash
   cd backend
   python3.11 -m venv .venv
   source .venv/bin/activate
   pip install --upgrade pip
   pip install -r requirements.txt
   cp .env.example .env
   # Add a new SECRET_KEY and optional chatbot provider key to .env.
   python app.py
   ```

2. In a second terminal, start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173). The API health endpoint is [http://127.0.0.1:5000/health](http://127.0.0.1:5000/health).

### Deploy to AWS

Follow the [Terraform deployment guide](deploy/terraform/README.md). It covers AWS CLI configuration, ECR image publishing, infrastructure creation, frontend publishing, and teardown. Review the Terraform plan before applying it. AWS resources can incur charges.

## Limitations and disclaimer

- DermaLens is an educational screening prototype, not a medical device or diagnostic service. It does not diagnose skin conditions or replace a qualified clinician.
- The model covers only acne, eczema, and rosacea. Similar-looking conditions, image quality, and differences between the supplied dataset and real-world images can affect results.
- The reported test metrics are not clinical validation and should not be interpreted as a guarantee for individual predictions.
- The AWS deployment stores SQLite data on the ECS task's temporary filesystem. Account data may be lost if ECS replaces the task; this deployment does not include RDS.
- The AWS demo stack has been destroyed to avoid ongoing costs. Screenshots and a video walkthrough are retained as evidence of the deployment.
- The chatbot requires an optional provider API key configured through Terraform/Secrets Manager. Do not commit `.env`, credentials, or Terraform state.
