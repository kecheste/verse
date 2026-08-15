import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Member, MemberSchema } from './schemas/member.schema';
import { MembersRepository } from './repositories/members.repository';
import { MembersService } from './services/members.service';
import { MembersController } from './controllers/members.controller';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Member.name, schema: MemberSchema }]),
  ],
  controllers: [MembersController],
  providers: [MembersRepository, MembersService],
  exports: [MembersService, MembersRepository],
})
export class MembersModule {}
