import { Injectable } from '@nestjs/common';
import { ApprovalRepository } from './approval.repository.js';

class ApprovalService {
  constructor(approvalRepository) {
    this.approvalRepository = approvalRepository;
  }

  create(createApprovalDto) {
    const approval = this.approvalRepository.create(createApprovalDto);
    return this.approvalRepository.save(approval);
  }

  findAll() {
    return this.approvalRepository.findAll();
  }
}

Injectable()(ApprovalService);
Reflect.defineMetadata(
  'design:paramtypes',
  [ApprovalRepository],
  ApprovalService,
);

export { ApprovalService };
