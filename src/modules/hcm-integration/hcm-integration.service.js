import { BadGatewayException, Injectable } from '@nestjs/common';
import axios from 'axios';
import { HcmIntegrationRepository } from './hcm-integration.repository.js';
import { AuditLogService } from '../audit-log/audit-log.service.js';

class HcmIntegrationService {
  constructor(hcmIntegrationRepository, auditLogService) {
    this.hcmIntegrationRepository = hcmIntegrationRepository;
    this.auditLogService = auditLogService;
  }

  create(createHcmIntegrationDto) {
    const integration = this.hcmIntegrationRepository.create(
      createHcmIntegrationDto,
    );
    return this.hcmIntegrationRepository.save(integration);
  }

  findAll() {
    return this.hcmIntegrationRepository.findAll();
  }

  async getActiveIntegration() {
    const integrations = await this.hcmIntegrationRepository.findAll();
    return integrations.find((integration) => integration.status === 'active');
  }

  async validateTimeOffRequest(payload) {
    const integration = await this.getActiveIntegration();
    if (!integration) {
      return { isValid: true };
    }

    try {
      const response = await axios.post(
        `${integration.endpoint}/validate`,
        payload,
      );
      await this.auditLogService.logEvent(
        'hcm.api.validate.success',
        'system',
        {
          endpoint: `${integration.endpoint}/validate`,
          employeeId: payload.employeeId,
        },
      );
      if (response.data?.isValid === false) {
        throw new BadGatewayException(
          response.data?.message || 'HCM validation rejected the request',
        );
      }
      return response.data;
    } catch (error) {
      await this.auditLogService.logEvent('hcm.api.validate.failed', 'system', {
        endpoint: `${integration.endpoint}/validate`,
        employeeId: payload.employeeId,
        error: error.message,
      });
      if (error instanceof BadGatewayException) {
        throw error;
      }
      throw new BadGatewayException('Unable to validate request with HCM');
    }
  }

  async deductBalance(payload) {
    const integration = await this.getActiveIntegration();
    if (!integration) {
      return { success: true };
    }

    try {
      await axios.post(`${integration.endpoint}/deduct`, payload);
      await this.auditLogService.logEvent('hcm.api.deduct.success', 'system', {
        endpoint: `${integration.endpoint}/deduct`,
        employeeId: payload.employeeId,
        days: payload.days,
      });
      return { success: true };
    } catch {
      await this.auditLogService.logEvent('hcm.api.deduct.failed', 'system', {
        endpoint: `${integration.endpoint}/deduct`,
        employeeId: payload.employeeId,
      });
      throw new BadGatewayException('HCM balance deduction failed');
    }
  }

  async restoreBalance(payload) {
    const integration = await this.getActiveIntegration();
    if (!integration) {
      return { success: true };
    }

    try {
      await axios.post(`${integration.endpoint}/external-adjustment`, {
        employeeId: payload.employeeId,
        deltaDays: payload.days,
        reason: 'Rollback adjustment from failed approval transaction',
      });
      await this.auditLogService.logEvent('hcm.api.restore.success', 'system', {
        endpoint: `${integration.endpoint}/external-adjustment`,
        employeeId: payload.employeeId,
      });
    } catch {
      await this.auditLogService.logEvent('hcm.api.restore.failed', 'system', {
        endpoint: `${integration.endpoint}/external-adjustment`,
        employeeId: payload.employeeId,
      });
      return { success: false };
    }
    return { success: true };
  }

  async fetchBalance(employeeId) {
    const integration = await this.getActiveIntegration();
    if (!integration) {
      return { remainingDays: 0 };
    }

    try {
      const response = await axios.get(`${integration.endpoint}/balance`, {
        params: { employeeId },
      });
      await this.auditLogService.logEvent('hcm.api.balance.success', 'system', {
        endpoint: `${integration.endpoint}/balance`,
        employeeId,
      });
      return response.data;
    } catch {
      await this.auditLogService.logEvent('hcm.api.balance.failed', 'system', {
        endpoint: `${integration.endpoint}/balance`,
        employeeId,
      });
      throw new BadGatewayException('Unable to pull balances from HCM');
    }
  }

  async batchSync(payload) {
    const integration = await this.getActiveIntegration();
    if (!integration) {
      return { success: true, processedCount: 0 };
    }

    try {
      const response = await axios.post(
        `${integration.endpoint}/batch-sync`,
        payload,
      );
      await this.auditLogService.logEvent(
        'hcm.api.batch-sync.success',
        'system',
        {
          endpoint: `${integration.endpoint}/batch-sync`,
        },
      );
      return response.data;
    } catch {
      await this.auditLogService.logEvent(
        'hcm.api.batch-sync.failed',
        'system',
        {
          endpoint: `${integration.endpoint}/batch-sync`,
        },
      );
      throw new BadGatewayException('HCM batch sync failed');
    }
  }
}

Injectable()(HcmIntegrationService);
Reflect.defineMetadata(
  'design:paramtypes',
  [HcmIntegrationRepository, AuditLogService],
  HcmIntegrationService,
);

export { HcmIntegrationService };
