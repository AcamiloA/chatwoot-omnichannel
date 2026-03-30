import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { QueueAgingService } from '../../application/services/queue-aging.service';

@Injectable()
export class QueueAgingScheduler {
    constructor(private readonly service: QueueAgingService) { }

    @Cron('*/1 * * * *') // cada minuto
    async handle() {
        await this.service.execute();
    }
}