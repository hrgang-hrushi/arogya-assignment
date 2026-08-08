import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from './entities/user.entity';
import { UserProfile } from './entities/user-profile.entity';
import { SpamReport } from './entities/spam-report.entity';
import { NumberStats } from './entities/number-stats.entity';
import { CategoryStats } from './entities/category-stats.entity';

import { AuthModule } from './auth/auth.module';
import { ReportsModule } from './reports/reports.module';
import { StatsModule } from './stats/stats.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.example'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', 'postgres'),
        password: config.get<string>('DB_PASSWORD', 'postgres'),
        database: config.get<string>('DB_DATABASE', 'postgres'),
        schema: config.get<string>('DB_SCHEMA', 'app'),
        entities: [User, UserProfile, SpamReport, NumberStats, CategoryStats],
        synchronize: false, // Managed strictly via schema.sql per Arogya standards
        logging: config.get<string>('NODE_ENV') === 'development',
      }),
    }),
    AuthModule,
    ReportsModule,
    StatsModule,
    AdminModule,
  ],
})
export class AppModule {}
