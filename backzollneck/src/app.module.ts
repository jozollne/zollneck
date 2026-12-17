import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Users } from './auth/entities/users.entity';
import { FormatFileModule } from './format-file/fileConvertor.module';
import { YoutubeModule } from './youtube/youtube.module';
import { CloudModule } from './cloud/cloud.module';
import { ContactModule } from './contact/contact.module';
import { Contact } from './contact/entities/contact.entity';
import { ScreenshotModule } from './screenshot/screenshot.module';
import { MinecraftModule } from './minecraft/minecraft.module';
import { CommandLog } from './minecraft/entities/commandLog.entity';
import { PokerModule } from './poker/poker.module';
import { Poker } from './poker/entities/history.entity';
import { ArkModule } from './ark/ark.module';
import { ArkCommandLog } from './ark/entities/arkCommandLog.entity';
import { ArkAuditLog } from './ark/entities/arkAuditLog.entity';
import { ArkAdminLog } from './ark/entities/arkAdminLog.entity';
import { SharedLink } from './cloud/entities/shared-link.entity';
import { SharedLinkAccessLog } from './cloud/entities/shared-link-access-log.entity';
import { BucketlistModule } from './bucketlist/bucketlist.module';
import { Bucketlist } from './bucketlist/entities/bucketlist.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'jozollne',
      password: process.env.DB_PASSWORD,
      database: 'zollneckdb',
      entities: [Users, Contact, CommandLog, Poker, ArkCommandLog, ArkAuditLog, ArkAdminLog, SharedLink, SharedLinkAccessLog, Bucketlist],
      synchronize: true,
    }),
    AuthModule,
    FormatFileModule,
    YoutubeModule,
    CloudModule,
    ContactModule,
    ScreenshotModule,
    MinecraftModule,
    PokerModule,
    ArkModule,
    BucketlistModule,
  ],

})
export class AppModule { }
