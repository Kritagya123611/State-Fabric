import { Octokit } from "octokit";
import process from "process";

export class GithubService {
    private octokit: Octokit;

    constructor(initialToken?: string) {
        const token = initialToken || process.env.GITHUB_TOKEN;
        this.octokit = new Octokit({
            auth: token
        });
    }

    public setToken(newToken: string) {
        this.octokit = new Octokit({
            auth: newToken
        });
        console.log("GitHub token updated successfully for StateFabric.");
    }

    async createCommitComment(owner: string, repo: string, commitSha: string, body: string) {
        try {
            await this.octokit.rest.repos.createCommitComment({
                owner,
                repo,
                commit_sha: commitSha,
                body,
            });
            console.log(`Comment posted to ${commitSha}`);
        } catch (error) {
            console.error('Error posting comment:', error);
            throw error;
        }
    }

    async setCommitStatus(owner: string, repo: string, sha: string, state: 'pending' | 'success' | 'failure', description: string) {
        try {
            await this.octokit.rest.repos.createCommitStatus({
                owner,
                repo,
                sha,
                state,
                description,
                context: "StateFabric / Terraform Execution"
            });
            console.log(`Status updated to ${state} for ${sha}`);
        } catch (error) {
            console.error('Error setting commit status:', error);
            throw error;
        }
    }
}