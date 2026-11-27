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

## Project introduction

DermaLens combines a React/Vite application, a Flask API, and a TensorFlow/Keras image classifier with an AWS deployment defined in Terraform. Users can submit or capture a skin image for a preliminary classification across acne, eczema, and rosacea. The project demonstrates full-stack development, containerization, and cloud infrastructure automation.

## Live demo and video demonstration

- **Live demo:** [Open DermaLens](https://d2hb36ixmu1bhz.cloudfront.net) — this is the URL used during deployment; it may be offline if the demo infrastructure has been removed.
- **Video walkthrough:** [Watch the DermaLens demo](docs/dermalens-demo.mp4)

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

See [the architecture notes](docs/aws-architecture.md) for component details and network flow.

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
- The public demo depends on the AWS stack remaining deployed. See the deployment guide for teardown instructions.
- The chatbot requires an optional provider API key configured through Terraform/Secrets Manager. Do not commit `.env`, credentials, or Terraform state.
