import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Approval } from './entities/approval.entity.js';
import { ApprovalController } from './approval.controller.js';
import { ApprovalRepository } from './approval.repository.js';
import { ApprovalService } from './approval.service.js';

class ApprovalModule {}

Module({
  imports: [TypeOrmModule.forFeature([Approval])],
  controllers: [ApprovalController],
  providers: [ApprovalRepository, ApprovalService],
  exports: [ApprovalRepository, ApprovalService, TypeOrmModule],
})(ApprovalModule);

export { ApprovalModule };
