import { spawn } from 'child_process';
import path from 'path';

export class TerraformService {
    private terraformDirectory: string;

    constructor(relativeFolderPath: string) {
        // Resolve the absolute path to where your HCL files will live
        this.terraformDirectory = path.resolve(process.cwd(), relativeFolderPath);
    }

    // A generic executor that streams terminal output back to Node
private async runCommand(args: string[]): Promise<void> {
        return new Promise((resolve, reject) => {
            console.log(`\n⚙️  Running: terraform ${args.join(' ')}`);
            
            // 🔨 THE SLEDGEHAMMER FIX
            // Replace the string below with the exact output you got from `which terraform`
            const terraformExecutablePath = '/usr/bin/terraform'; // <--- PASTE YOUR PATH HERE
            
            const tfProcess = spawn(terraformExecutablePath, args, {
                cwd: this.terraformDirectory,
                env: process.env, 
                shell: false // Keep this false since we are using the absolute Linux path
            });

            // Stream standard output (the green text)
            tfProcess.stdout.on('data', (data) => {
                process.stdout.write(`[TF] ${data}`);
            });

            // Stream error output (the red text)
            tfProcess.stderr.on('data', (data) => {
                process.stderr.write(`[TF ERR] ${data}`);
            });

            tfProcess.on('close', (code) => {
                if (code === 0) {
                    resolve();
                } else {
                    reject(new Error(`Terraform failed with exit code ${code}`));
                }
            });
            
            // Catch if Terraform CLI isn't installed or path is wrong
            tfProcess.on('error', (err) => {
                console.error(`\n🚨 Failed to start Terraform process: ${err.message}`);
                reject(err);
            });
        });
    }
    // The main sequence triggered by the webhook
    public async deploy() {
        try {
            // 1. Initialize (downloads the AWS provider)
            await this.runCommand(['init', '-no-color']);
            
            // 2. Apply the changes automatically
            await this.runCommand(['apply', '-auto-approve', '-no-color']);
            
            return true;
        } catch (error) {
            console.error('\n❌ Deployment failed.');
            return false;
        }
    }
}