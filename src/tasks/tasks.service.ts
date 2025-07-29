import {
    ForbiddenException,
    Injectable,
    Logger,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from '../entities/task.entity';
import { Repository } from 'typeorm';
import { EditTaskDto } from './dto/edit-task.dto';
import { UserPayload } from 'src/types/user.interface';

@Injectable()
export class TasksService {
    private readonly logger = new Logger(TasksService.name);

    constructor(
        @InjectRepository(Task)
        private readonly tasksRepository: Repository<Task>,
    ) {}

    async listTasks(user: UserPayload) {
        const tasks = await this.tasksRepository.find({
            where: { owner: { id: user.id } },
        });

        return tasks;
    }

    async getTask(id: string, user?: UserPayload) {
        const task = await this.tasksRepository.findOne({
            where: { id },
            relations: ['owner'],
        });

        if (!task) {
            throw new NotFoundException('Task not found');
        }

        if (task.owner.id !== user.id) {
            this.logger.warn(
                `User ${user.id} tried to access task ${task.id} without permission`,
            );
            throw new ForbiddenException(
                'You are not allowed to access this task',
            );
        }

        return task;
    }

    async editTask(body: EditTaskDto, user: UserPayload) {
        const task = await this.tasksRepository.findOne({
            where: { id: body.id },
            relations: ['owner'],
        });

        if (!task) {
            throw new NotFoundException('Task not found');
        }

        if (task.owner.id !== user.id) {
            this.logger.warn(
                `User ${user.id} tried to edit task ${task.id} without permission`,
            );
            throw new ForbiddenException(
                'You are not allowed to edit this task',
            );
        }
        await this.tasksRepository.update(body.id, body);
        this.logger.log(`Task ${task.id} edited by user ${user.id}`);

        const editedTask = await this.getTask(body.id, user);

        return editedTask;
    }
}
