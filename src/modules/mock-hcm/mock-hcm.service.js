import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MockHcmRepository } from './mock-hcm.repository.js';

class MockHcmService {
  constructor(mockHcmRepository, configService) {
    this.mockHcmRepository = mockHcmRepository;
    this.configService = configService;
  }

  shouldFail(forceFail = false) {
    if (forceFail) {
      return true;
    }
    const failureRate = Number(
      this.configService.get('mockHcm.failureRate') || 0.15,
    );
    return Math.random() < failureRate;
  }

  async getOrCreateBalance(employeeId) {
    let balance = await this.mockHcmRepository.findByEmployeeId(employeeId);
    if (!balance) {
      balance = this.mockHcmRepository.create({
        employeeId,
        availableDays: 20,
        usedDays: 0,
      });
      balance = await this.mockHcmRepository.save(balance);
    }
    return balance;
  }

  computeRemaining(balance) {
    return Number((balance.availableDays - balance.usedDays).toFixed(2));
  }

  async getBalance(employeeId) {
    const balance = await this.getOrCreateBalance(employeeId);
    return {
      employeeId: balance.employeeId,
      availableDays: balance.availableDays,
      usedDays: balance.usedDays,
      remainingDays: this.computeRemaining(balance),
      updatedAt: balance.updatedAt,
    };
  }

  async validate(dto) {
    if (this.shouldFail(dto.forceFail)) {
      throw new InternalServerErrorException('Mock HCM intermittent failure');
    }

    const balance = await this.getOrCreateBalance(dto.employeeId);
    const remaining = this.computeRemaining(balance);
    const isValid = remaining >= dto.days;
    return {
      isValid,
      remainingDays: remaining,
      message: isValid ? 'Validation passed' : 'Insufficient HCM balance',
    };
  }

  async deduct(dto) {
    if (this.shouldFail(dto.forceFail)) {
      throw new InternalServerErrorException('Mock HCM deduction failed');
    }

    const balance = await this.getOrCreateBalance(dto.employeeId);
    const remaining = this.computeRemaining(balance);
    if (remaining < dto.days) {
      throw new BadRequestException('Insufficient balance in HCM');
    }

    balance.usedDays = Number((balance.usedDays + dto.days).toFixed(2));
    await this.mockHcmRepository.save(balance);
    return {
      success: true,
      employeeId: balance.employeeId,
      remainingDays: this.computeRemaining(balance),
    };
  }

  async externalAdjustment(dto) {
    if (this.shouldFail(dto.forceFail)) {
      throw new InternalServerErrorException(
        'Mock HCM external adjustment failed',
      );
    }

    const balance = await this.getOrCreateBalance(dto.employeeId);
    const projected = Number(
      (balance.availableDays + dto.deltaDays).toFixed(2),
    );
    if (projected < balance.usedDays) {
      throw new BadRequestException(
        'Adjustment would make available days lower than used days',
      );
    }

    balance.availableDays = projected;
    await this.mockHcmRepository.save(balance);
    return {
      success: true,
      employeeId: balance.employeeId,
      availableDays: balance.availableDays,
      usedDays: balance.usedDays,
      reason: dto.reason || null,
    };
  }

  async batchSync(dto) {
    if (this.shouldFail(dto.forceFail)) {
      throw new InternalServerErrorException('Mock HCM batch sync failed');
    }

    const applyAnniversaryBonus = dto.applyAnniversaryBonus ?? true;
    const applyYearlyRefresh = dto.applyYearlyRefresh ?? false;
    const employeeIds = dto.employeeIds || [];

    const balances =
      employeeIds.length > 0
        ? await this.mockHcmRepository.findByEmployeeIds(employeeIds)
        : await this.mockHcmRepository.findAll();

    const now = new Date();
    const updated = [];
    for (const balance of balances) {
      if (applyAnniversaryBonus) {
        balance.availableDays = Number((balance.availableDays + 1).toFixed(2));
        balance.lastAnniversaryBonusAt = now;
      }
      if (applyYearlyRefresh) {
        balance.usedDays = 0;
        balance.lastYearlyRefreshAt = now;
      }
      await this.mockHcmRepository.save(balance);
      updated.push({
        employeeId: balance.employeeId,
        availableDays: balance.availableDays,
        usedDays: balance.usedDays,
      });
    }

    return {
      success: true,
      processedCount: updated.length,
      applied: {
        anniversaryBonus: applyAnniversaryBonus,
        yearlyRefresh: applyYearlyRefresh,
      },
      balances: updated,
    };
  }
}

Injectable()(MockHcmService);
Reflect.defineMetadata(
  'design:paramtypes',
  [MockHcmRepository, ConfigService],
  MockHcmService,
);

export { MockHcmService };
