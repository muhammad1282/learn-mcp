import {defineConfig} from "cf/config";
import * as entrypoint from "./worker.ts" with {type:"cf-worker"};
export default defineConfig({worker:{entrypoint,name:"learn-mcp-step-18-rollback-lab",compatibilityDate:"2026-12-16"}});
