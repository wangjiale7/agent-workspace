import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { SearchTool } from './tools/search.tool';
import { CrawlTool } from './tools/crawl.tool';
import { LlmModule } from '../llm/llm.module';

@Module({
  imports: [LlmModule],
  providers: [AgentService, SearchTool, CrawlTool],
  exports: [AgentService],
})
export class AgentModule {}
