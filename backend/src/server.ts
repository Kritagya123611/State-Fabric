import express from 'express';
import cors from 'cors';
import { Webhooks, createNodeMiddleware } from '@octokit/webhooks';
import dotenv from 'dotenv';
import { GithubService } from './github.services.js'; 
import { TerraformService } from './terraform.services.js'; 

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());

const github = new GithubService();
github.setToken(process.env.GITHUB_TOKEN as string);

const webhooks = new Webhooks({
  secret: process.env.GITHUB_WEBHOOK_SECRET as string,
});
//testing terraform123
//testing terraform456
//testing terraform789
//testing terraform101112
// 👈 2. Point this to where your Terraform files will live
// Adjust this path if your folder structure is slightly different
const terraform = new TerraformService('../terraform-projects/environments/dev'); 

// Listen for the 'push' event
// Listen for the 'push' event
webhooks.on('push', async ({ id, name, payload }) => {
  const repoName = payload.repository.name;
  const owner = payload.repository.owner.login;
  const branch = payload.ref.replace('refs/heads/', '');
  const commitSha = payload.after; 

  // 🌟 NEW: Extract the Team/Tenant Name from the Commit Message
  const commitMessage = payload.head_commit?.message?.toLowerCase() || "";
  const match = commitMessage.match(/\[(.*?)\]/);
  // If they used brackets like [fraud-team], use that. Otherwise, fallback to "default-team"
  const tenantName = match ? match[1].replace(/\s+/g, '-') : "default-team";

  console.log(`\n [Push Event ID: ${id}]`);
  console.log(`Repository: ${owner}/${repoName}`);
  console.log(`Branch: ${branch}`);
  console.log(`Commit Message: "${commitMessage}"`);

  if (branch === 'main' || branch === 'master') {
    console.log(`🎟️ IT Request Approved: Provisioning workspace for tenant: ${tenantName}`);
    console.log(`Triggering StateFabric execution for commit: ${commitSha}...`);

    try {
      await github.setCommitStatus(owner, repoName, commitSha, 'pending', `Provisioning AWS workspace for ${tenantName}...`);

      // 🌟 NEW: Pass the team name to Terraform via Environment Variables
      // Because your spawn command uses process.env, Terraform will automatically catch TF_VAR_tenant_name
      process.env.TF_VAR_tenant_name = tenantName;

      // Run Terraform
      const isSuccess = await terraform.deploy();

      if (isSuccess) {
        await github.setCommitStatus(owner, repoName, commitSha, 'success', 'Workspace Deployed!');
        await github.createCommitComment(
          owner, 
          repoName, 
          commitSha, 
          `✅ **StateFabric IDP**: Secure Data Workspace successfully provisioned for **${tenantName}**.\n\nIncludes: Isolated S3 Data Lake, AWS Glue Catalog, and strict IAM Developer Role.`
        );
      } else {
        await github.setCommitStatus(owner, repoName, commitSha, 'failure', 'Terraform apply failed.');
        await github.createCommitComment(
          owner, 
          repoName, 
          commitSha, 
          `❌ **StateFabric IDP**: Pipeline failed to provision workspace for ${tenantName}. Check Node.js logs.`
        );
      }

    } catch (error) {
      console.error(`Failed to process webhook:`, error);
      await github.setCommitStatus(owner, repoName, commitSha, 'failure', 'Internal Server Error in Control Plane.');
    }
  } else {
    console.log(`⏭Ignoring push to branch '${branch}'.`);
  }
});

// Optional: Catch errors so the server doesn't crash if GitHub sends a malformed payload
webhooks.onError((error) => {
  console.error(`Webhook Error: ${error.name}`, error.message);
});
//testing
//testing2
// Mount the Webhook Middleware
app.use('/api/github/webhooks', createNodeMiddleware(webhooks, { path: '/' }));

// Start the Executor
app.listen(port, () => {
  console.log(`\n=========================================`);
  console.log(`StateFabric Executor running on port ${port}`);
  console.log(`Listening for GitHub Webhooks at /api/github/webhooks`);
  console.log(`=========================================\n`);
});