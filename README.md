# StateFabric: Intent-Driven Internal Developer Platform (IDP)

![Node.js](https://img.shields.io/badge/Node.js-v18+-green?logo=node.js)
![Terraform](https://img.shields.io/badge/Terraform-1.14+-844FBA?logo=terraform)
![AWS](https://img.shields.io/badge/AWS-Cloud-FF9900?logo=amazonaws)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript)

StateFabric is an event-driven **Infrastructure Vending Machine** designed for enterprise Data Engineering teams. It abstracts away cloud complexity by allowing central DevOps teams to instantly provision secure, isolated AWS Data Workspaces via simple GitOps pull request approvals.

## The Problem & Solution

**The Problem:** In modern data organizations, allowing developers to manually provision their own cloud infrastructure (like S3 buckets or IAM roles) is a massive security risk. Furthermore, manual IT ticketing for new environments drastically increases time-to-market.

**The Solution:** Separation of Concerns. Developers write code; StateFabric handles the infrastructure. When a manager merges a PR approving a new team workspace, StateFabric’s Node.js Control Plane intercepts the webhook, parses the intent, and dynamically injects the context into HashiCorp Terraform. It instantly provisions a secure, "pre-made" Data Lakehouse environment ready for day-one development.

---

## Key Features

* **Dynamic Intent Parsing:** Reads commit messages (e.g., `approve workspace for [fraud-team]`) using regex to dynamically generate tenant-specific infrastructure.
* **Automated AWS Vending:** Provisions isolated S3 Data Lakes, AWS Glue Catalog Databases, and strict IAM Developer roles on the fly.
* **Real-Time GitHub Feedback:** Uses Octokit to automatically update commit statuses (`Pending` , `Success` , `Failure` ) and posts detailed infrastructure reports directly to the PR timeline.
* **Zero-Touch Provisioning:** Completely eliminates the need to manually click through the AWS Management Console.

---

## System Architecture

```mermaid
sequenceDiagram
    participant Manager as DevOps Manager
    participant GitHub as GitHub Webhook
    participant Node as Node.js Control Plane
    participant TF as Terraform Engine
    participant AWS as AWS Cloud

    Manager->>GitHub: Merges PR "approve workspace for [kiet-analytics]"
    GitHub-->>Node: POST /api/github/webhooks
    Node->>Node: Parse regex & extract Tenant Name
    Node->>GitHub: Set Status: Pending 
    Node->>TF: spawn('terraform apply') with TF_VAR_tenant_name
    TF->>AWS: Authenticate via IAM Bot User
    TF->>AWS: Provision S3, Glue Catalog, and IAM Role
    AWS-->>TF: Apply Complete
    TF-->>Node: Exit Code 0 (Success)
    Node->>GitHub: Set Status: Success  & Post Comment
```
---

## Tech Stack

- **Control Plane:** Node.js, Express, TypeScript  
- **GitOps Integration:** `@octokit/webhooks`  
- **Infrastructure as Code (IaC):** HashiCorp Configuration Language (HCL), Terraform CLI  
- **Cloud Provider:** Amazon Web Services (AWS)

---

## Local Setup & Installation

###  Prerequisites

- Node.js (v18+)
- Terraform CLI installed and added to system `PATH`
- An AWS Account with an IAM User configured for CLI access

---

###  Clone & Install

```bash
git clone https://github.com/yourusername/State-Fabric.git
cd State-Fabric/backend
npm install
```
###  Environment Variables

Create a `.env` file inside the `backend` directory:

```env
# Server Configuration
PORT=3000

# GitHub Configuration
GITHUB_TOKEN=ghp_your_classic_personal_access_token
GITHUB_WEBHOOK_SECRET=your_custom_secure_string

# AWS Configuration (IAM User with S3/Glue/IAM access)
AWS_ACCESS_KEY_ID=AKIA_YOUR_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_KEY
AWS_REGION=us-east-1
```
### Start the Executor

```bash
npm run dev
ngrok http 3000
```

## Usage

StateFabric listens for push events to the main branch.
To trigger the infrastructure vending machine, push a commit containing the approval syntax:
```bash
git commit -m "feat: approve workspace for [data-science-team-alpha]"
git push origin main
```

## Goal

StateFabric provides a secure, automated, and scalable control plane for provisioning data engineering workspaces using GitOps principles.
