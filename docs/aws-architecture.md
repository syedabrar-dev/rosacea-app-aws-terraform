# DermaLens AWS Architecture

DermaLens is deployed in `ap-southeast-2` using Terraform. CloudFront serves
the React frontend from a private S3 bucket and routes the app's API paths to
the Flask service on ECS Fargate.

```mermaid
flowchart LR
  User[Browser] -->|HTTPS| CF[CloudFront]
  CF -->|Frontend files via OAC| S3[Private S3 bucket]
  CF -->|/auth, /predict, /chat, /health| ALB[Public Application Load Balancer]
  subgraph AWS[AWS ap-southeast-2]
    ALB -->|HTTP port 5000| ECS[ECS Fargate Flask task]
    ECR[ECR container image] --> ECS
    ECS --> SQLite[(SQLite in task storage)]
    ECS --> Secrets[Secrets Manager]
    ECS --> Logs[CloudWatch Logs]
  end
```

## Components

- **Frontend:** React/Vite build stored in a private S3 bucket. CloudFront uses
  Origin Access Control to read the bucket and serves the site over HTTPS.
- **API:** Flask and the trained TensorFlow model run in one ECS Fargate task.
  A public HTTP Application Load Balancer forwards requests to the task; the
  task security group accepts inbound traffic only from the load balancer.
- **Container image:** Docker builds the backend image and stores it in ECR.
- **Configuration and logs:** Secrets Manager supplies the session key and
  optional chatbot API keys. Container logs go to CloudWatch Logs.
- **Data:** SQLite is stored on the task's temporary filesystem. There is no
  RDS database in this Tier 2 deployment; account data can be lost if ECS
  replaces the task.

Terraform manages the AWS infrastructure. The local Terraform state and
`terraform.tfvars` contain sensitive deployment data and are excluded from Git.
