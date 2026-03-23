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
webhooks.on('push', async ({ id, name, payload }) => {
  const repoName = payload.repository.name;
  const owner = payload.repository.owner.login;
  const branch = payload.ref.replace('refs/heads/', '');
  const commitSha = payload.after; // The SHA of the latest commit

  console.log(`\n [Push Event ID: ${id}]`);
  console.log(`Repository: ${owner}/${repoName}`);
  console.log(`Branch: ${branch}`);

  if (branch === 'main' || branch === 'master') {
    console.log(`Triggering StateFabric execution for commit: ${commitSha}...`);

    try {
      // 3. EXECUTION LOGIC STARTS HERE
      
      // Step A: Tell GitHub UI we are working on it (Yellow Circle)
      await github.setCommitStatus(owner, repoName, commitSha, 'pending', 'Provisioning AWS ML workspace...');

      // Step B: Run the Terraform commands in the terminal
      const isSuccess = await terraform.deploy();

      // Step C: Report the results back to GitHub
      if (isSuccess) {
        await github.setCommitStatus(owner, repoName, commitSha, 'success', 'Infrastructure Deployed!');
        await github.createCommitComment(
          owner, 
          repoName, 
          commitSha, 
          `✅ **StateFabric**: Infrastructure successfully provisioned on AWS.`
        );
      } else {
        await github.setCommitStatus(owner, repoName, commitSha, 'failure', 'Terraform apply failed.');
        await github.createCommitComment(
          owner, 
          repoName, 
          commitSha, 
          `❌ **StateFabric**: Pipeline failed. Check the Node.js server logs for details.`
        );
      }

    } catch (error) {
      console.error(`Failed to process webhook:`, error);
      // Failsafe: if the Node code itself crashes, tell GitHub it failed
      await github.setCommitStatus(owner, repoName, commitSha, 'failure', 'Internal Server Error in Control Plane.');
    }
  } else {
    console.log(`⏭Ignoring push to branch '${branch}'. StateFabric only watches main.`);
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