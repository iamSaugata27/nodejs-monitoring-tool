import express, { Request, Response } from 'express';
import { Registry, collectDefaultMetrics, Histogram } from 'prom-client';
import responseTime from 'response-time';
import { createLogger, transports } from 'winston';
import LokiTransport from 'winston-loki';
import { doSomeHeavyTask } from './utils.js';

const app = express();
const port = process.env.PORT || 8000;
const register = new Registry();
collectDefaultMetrics({ register });
const reqResTime = new Histogram({
    name: "http_express_req_res_time",
    help: "This tells how much time taken by req and res",
    labelNames: ["method", "route", "statusCode"],
    buckets: [1, 50, 100, 200, 400, 500, 800, 1000, 2000],
    registers: [register]
});
const options = {
    transports: [
        new LokiTransport({
            labels: {
                appName: 'expressApp'
            },
            host: "http://192.168.0.213:3100"
        })
    ]
}
const logger = createLogger(options);

app.use(responseTime((req, res, time) => {
    reqResTime.labels({
        method: req.method,
        route: req.url,
        statusCode: res.statusCode
    }).observe(time);
}))

app.get('/', (req: Request, res: Response) => {
    logger.info('Req came to home router');
    return res.json({ message: 'Welcome into express server!' })
});

app.get('/metrics', async (req: Request, res: Response) => {
    res.setHeader('Content-Type', register.contentType);
    const metrics = await register.metrics();
    res.send(metrics);
});

app.get('/slow', async (req: Request, res: Response) => {
    try {
        logger.info('Req came to slow router');
        const timeTaken = await doSomeHeavyTask();
        return res.status(200).json({
            message: `Heavy task completed in ${timeTaken}ms`
        });
    }
    catch (error: any) {
        logger.error(error.message);
        return res.status(500).json({
            error: 'Internal Server error'
        });
    }
})

app.listen(port, () => console.info(`Server is listening at port ${port}`));