import { AssignmentRepository } from './domain/repositories/assignment.repository';
import { PrismaAssignmentRepository } from './infrastructure/prisma-assignment.repository';
import { PrismaModule } from 'src/shared/infrastructure/database/prisma/prisma.module';
import { AssignmentHistoryRepository } from './domain/repositories/assignment-history.repository';
import { PrismaAssignmentHistoryRepository } from './infrastructure/repositories/prisma-assignment-history.repository';

import { Module } from '@nestjs/common';


@Module({
    imports: [PrismaModule],
    providers: [
        {
            provide: AssignmentRepository,
            useClass: PrismaAssignmentRepository,
        },
        {
            provide: AssignmentHistoryRepository,
            useClass: PrismaAssignmentHistoryRepository,
        },
    ],
    exports: [AssignmentRepository],
})
export class AssignmentsModule { }