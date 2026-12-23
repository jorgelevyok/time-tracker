/**
 * Lee las variables de entorno y las agrupa para ConfigService.
 * Si falta un valor, usa un default de desarrollo.
 */
export default () => ({
    serviceName: process.env.SERVICE_NAME || 'time_tracker',
    environment: process.env.NODE_ENV || 'development',
    port: process.env.PORT || '3001',
    debug: process.env.DEBUG === 'true',
    isProduction: process.env.NODE_ENV === 'production',
    databases: {
        time_tracker: {
            type: 'postgres',
            host: process.env.TIME_TRACKER_DATABASE_HOST || 'localhost',
            port: parseInt(process.env.TIME_TRACKER_DATABASE_PORT ?? '5432', 10),
            username: process.env.TIME_TRACKER_DATABASE_USERNAME || 'postgres',
            password: process.env.TIME_TRACKER_DATABASE_PASSWORD,
            name: process.env.TIME_TRACKER_DATABASE_NAME || 'time_tracker',
        },
    },
    jwt: {
        secret: process.env.JWT_SECRET,
    },
});
