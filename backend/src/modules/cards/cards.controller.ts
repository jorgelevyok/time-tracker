/**
 * Endpoints de registros de tiempo.
 * Cada usuario solo ve y modifica sus propios registros.
 */
import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUserDTO } from '../../common/dto/common.dto.js';
import { User } from '../../common/decorators/controllers.decorators.js';
import { CardsService } from './cards.service.js';
import { CardParamDTO, GetCardsQueryDTO, PatchCardBodyDTO, PostCardBodyDTO } from './dto/card.dto.js';

@ApiTags('Cards')
@ApiBearerAuth()
@Controller('cards')
export class CardsController {
    constructor(private readonly cardsService: CardsService) {}

    /** Lista registros. Acepta filtros por proyecto, estado y texto. */
    @Get()
    list(@User() user: AuthUserDTO, @Query() query: GetCardsQueryDTO) {
        return this.cardsService.list(user, query);
    }

    /** Crea un registro asociado a un proyecto visible. */
    @Post()
    create(@User() user: AuthUserDTO, @Body() body: PostCardBodyDTO) {
        return this.cardsService.create(user, body);
    }

    /** Actualiza un registro propio. */
    @Patch(':entry_id_public')
    update(@User() user: AuthUserDTO, @Param() params: CardParamDTO, @Body() body: PatchCardBodyDTO) {
        return this.cardsService.update(user, params.entry_id_public, body);
    }

    /** Elimina (soft delete) un registro propio. */
    @Delete(':entry_id_public')
    remove(@User() user: AuthUserDTO, @Param() params: CardParamDTO) {
        return this.cardsService.remove(user, params.entry_id_public);
    }
}
