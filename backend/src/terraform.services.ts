import { spawn } from 'child_process';
import path from 'path';

export class TerraformService {
    private terraformDirectory: string;

    constructor(relativeFolderPath: string) {
        this.terraformDirectory = path.resolve(process.cwd(), relativeFolderPath);
    }

private async runCommand(args: string[]): Promise<void> {
        return new Promise((resolve, reject) => {
            console.log(`\nRunning: terraform ${args.join(' ')}`);
            const terraformExecutablePath = '/usr/bin/terraform'; 
            
            const tfProcess = spawn(terraformExecutablePath, args, {
                cwd: this.terraformDirectory,
                env: process.env, 
                shell: false 
            });
            tfProcess.stdout.on('data', (data) => {
                process.stdout.write(`[TF] ${data}`);
            });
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
            tfProcess.on('error', (err) => {
                console.error(`\nFailed to start Terraform process: ${err.message}`);
                reject(err);
            });
        });
    }
    public async deploy() {
        try {
            await this.runCommand(['init', '-no-color']);
            await this.runCommand(['apply', '-auto-approve', '-no-color']);
            
            return true;
        } catch (error) {
            console.error('\nDeployment failed.');
            return false;
        }
    }
}