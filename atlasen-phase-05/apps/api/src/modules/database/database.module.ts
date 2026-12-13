import { Global, Module } from '@nestjs/common';
import { AtlasenDatabase } from '@atlasen/database';

@Global()
@Module({
  providers: [
    {
      provide: AtlasenDatabase,
      useFactory: (): AtlasenDatabase => {
        const connectionString = process.env.DATABASE_URL;
        if (!connectionString) throw new Error('DATABASE_URL is required; refusing to start with an implicit database');
        return new AtlasenDatabase(connectionString);
      },
    },
  ],
  exports: [AtlasenDatabase],
})
export class DatabaseModule {}
