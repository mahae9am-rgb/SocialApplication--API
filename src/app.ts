import express  from 'express'
import { router } from './app/route'
import { globalErrorHandler } from './lib/error/error.handler'
import path from "node:path"
import { createHandler } from "graphql-http/lib/use/express"
export function createApp(){
    const app = express()
app.use(express.static(path.join(process.cwd(), "src", "public")))

    app.use(express.json())

app.use(express.static(path.join(process.cwd(), "src", "public")))
    app.use('/api',router)
    app.use(globalErrorHandler)


    
    return app
}

