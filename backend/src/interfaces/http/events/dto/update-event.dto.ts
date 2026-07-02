import { PartialType } from '@nestjs/swagger';
import { CreateEventDto } from './create-event.dto';

// Toutes les propriétés deviennent optionnelles pour un PATCH partiel.
export class UpdateEventDto extends PartialType(CreateEventDto) {}
