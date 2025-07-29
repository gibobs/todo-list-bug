import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Request,
    UseGuards,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { AuthGuard } from '../auth/auth.guard';
import { EditTaskDto } from './dto/edit-task.dto';

@Controller('tasks')
@UseGuards(AuthGuard)
export class TasksController {
    constructor(private readonly tasksService: TasksService) {}

    @Get('')
    async listTasks(@Request() req) {
        return this.tasksService.listTasks(req.user);
    }

    @Get('/:id')
    async getTask(@Param('id') id: string, @Request() req) {
        return this.tasksService.getTask(id, req.user);
    }

    @Post('/edit')
    async editTask(@Body() body: EditTaskDto, @Request() req) {
        return this.tasksService.editTask(body, req.user);
    }
}
