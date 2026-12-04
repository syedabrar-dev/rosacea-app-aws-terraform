# DermaLens AWS architecture

DermaLens was deployed in `ap-southeast-2` as a two-tier application. CloudFront
served the React frontend from a private S3 bucket and routed API paths to a
Flask service on ECS Fargate behind an Application Load Balancer. Terraform
defined the infrastructure. The demo was destroyed after evidence was
captured, to avoid ongoing charges.

```mermaid
flowchart LR
  User[Browser] -->|HTTPS| CF[CloudFront]
  CF -->|Frontend files via OAC| S3[Private S3 bucket]
  CF -->|API paths| ALB[Application Load Balancer]
  subgraph AWS[AWS ap-southeast-2]
    ALB -->|HTTP port 5000| ECS[ECS Fargate Flask task]
    ECR[ECR container image] --> ECS
    ECS --> SQLite[(SQLite on task storage)]
    ECS --> Secrets[Secrets Manager]
    ECS --> Logs[CloudWatch Logs]
  end
```

## Components

- **Frontend:** React/Vite build in a private S3 bucket. CloudFront uses Origin
  Access Control to read the bucket and serves browser traffic over HTTPS.
- **API:** Flask and the trained TensorFlow model run in one ECS Fargate task.
  A public HTTP ALB forwards traffic to the task. The task security group
  accepts inbound API traffic only from that ALB.
- **Container image:** Docker builds the backend image and stores it in ECR.
- **Configuration and logs:** Secrets Manager supplies the session key and
  optional chatbot API keys. Container logs go to CloudWatch Logs.
- **Data:** SQLite is stored on the task's temporary filesystem. There is no
  RDS database in this Tier 2 demo; account data can be lost if ECS replaces
  the task.
- **Networking:** ECS tasks use public subnets and public IP addresses to avoid
  a NAT Gateway charge. The ALB security group allows HTTP from AWS's managed
  CloudFront origin-facing prefix list, instead of all IPv4 addresses.

## Design decisions and improvements

Fargate avoids managing EC2 hosts and fits the long-running Flask service that
loads a TensorFlow model. Lambda could reduce idle cost but would require
adapting the app and handling model startup and image-processing limits. The
trade-off is that a continuously running Fargate task and ALB cost money even
when there is little traffic.

SQLite kept the demonstration small, but it is not durable on ECS task storage.
I would use RDS PostgreSQL and migrations before storing user accounts for a
real service. RDS was excluded from this Tier 2 project by design.

Terraform state was kept locally for this single-user demonstration. For team
use, I would configure private, encrypted, versioned S3 state with native
locking (`use_lockfile = true`) and restricted access. State may contain
sensitive values and is excluded from Git. See the [Terraform S3 backend
documentation](https://developer.hashicorp.com/terraform/language/backend/s3).

## Rough running-cost estimate

A continuously running 1-vCPU/4-GiB Fargate task, one ALB, and three public IPv4
addresses in `ap-southeast-2` give a rough baseline near **US$80 per month**
using 730 hours/month: about $51 for Fargate, $18 for the ALB base hourly
charge, and $11 for the IPv4 addresses. This excludes ALB capacity units,
CloudFront data transfer, S3/ECR storage, CloudWatch logs, tax, and extra
traffic. The demo stack is destroyed and is not currently accruing these
runtime charges. Rates change; this is not a quote. Recalculate before
redeploying in the [AWS Pricing Calculator](https://calculator.aws/).
Published inputs are available from [Fargate pricing](https://aws.amazon.com/fargate/pricing/),
[Elastic Load Balancing pricing](https://aws.amazon.com/elasticloadbalancing/pricing/),
and [VPC pricing](https://aws.amazon.com/vpc/pricing/).

## Security limitation

The CloudFront viewer connection uses HTTPS, but the CloudFront-to-ALB origin
connection is configured for HTTP. Therefore, sign-in requests and API data
are not encrypted on that origin hop. The [AWS-managed prefix
list](https://docs.aws.amazon.com/vpc/latest/userguide/working-with-aws-managed-prefix-lists.html)
narrows network access to CloudFront origin-facing addresses, but it is shared
by CloudFront distributions and does not prove a request came from this
specific distribution. AWS recommends restricting ALB access to CloudFront
and using an origin custom header; before production use, I would also add a
custom domain and regional ACM certificate for HTTPS to the ALB. See [AWS's
CloudFront-to-ALB guidance](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/restrict-access-to-load-balancer.html).
The deployed prototype should not be used for real health data.

The local Terraform state and `terraform.tfvars` may contain sensitive
configuration and are excluded from Git.
