import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../../domain/errors/domain-error';

// Traduit les erreurs métier (DomainError) en réponses HTTP. C'est le seul endroit
// où le code métier rencontre le protocole HTTP : le domaine reste découplé.
const STATUS_BY_CODE: Record<string, number> = {
  VALIDATION_ERROR: HttpStatus.BAD_REQUEST,
  INVALID_CREDENTIALS: HttpStatus.UNAUTHORIZED,
  FORBIDDEN: HttpStatus.FORBIDDEN,
  NOT_FOUND: HttpStatus.NOT_FOUND,
  EMAIL_ALREADY_USED: HttpStatus.CONFLICT,
  EVENT_NOT_PUBLISHED: HttpStatus.CONFLICT,
  SLOT_FULL: HttpStatus.CONFLICT,
  DUPLICATE_RESERVATION: HttpStatus.CONFLICT,
  RESERVATION_LIMIT_REACHED: HttpStatus.CONFLICT,
  OVERLAPPING_RESERVATION: HttpStatus.CONFLICT,
  ALREADY_CHECKED_IN: HttpStatus.CONFLICT,
  RESERVATION_NOT_ACTIVE: HttpStatus.CONFLICT,
};

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter<DomainError> {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: DomainError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = STATUS_BY_CODE[exception.code] ?? HttpStatus.BAD_REQUEST;

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception.message, exception.stack);
    }

    response.status(status).json({
      statusCode: status,
      error: exception.code,
      message: exception.message,
    });
  }
}
