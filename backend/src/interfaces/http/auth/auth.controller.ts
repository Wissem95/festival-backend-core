import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RegisterUserUseCase } from '../../../application/auth/register-user.usecase';
import { LoginUseCase } from '../../../application/auth/login.usecase';
import { GetCurrentUserUseCase } from '../../../application/auth/get-current-user.usecase';
import { CurrentUser, CurrentUserContext } from '../../../shared/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { UserResponseDto, toUserResponse } from '../dto/user-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUser: RegisterUserUseCase,
    private readonly login: LoginUseCase,
    private readonly getCurrentUser: GetCurrentUserUseCase,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Inscription publique (crée un compte VISITOR).' })
  @ApiCreatedResponse({ type: UserResponseDto })
  async register(@Body() dto: RegisterDto): Promise<UserResponseDto> {
    const user = await this.registerUser.execute(dto);
    return toUserResponse(user);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Connexion : retourne un JWT et le profil.' })
  @ApiOkResponse({ type: AuthResponseDto })
  async signIn(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    const result = await this.login.execute(dto);
    return { accessToken: result.accessToken, user: toUserResponse(result.user) };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Profil de l\'utilisateur authentifié.' })
  @ApiOkResponse({ type: UserResponseDto })
  async me(@CurrentUser() current: CurrentUserContext): Promise<UserResponseDto> {
    const user = await this.getCurrentUser.execute(current.userId);
    return toUserResponse(user);
  }
}
