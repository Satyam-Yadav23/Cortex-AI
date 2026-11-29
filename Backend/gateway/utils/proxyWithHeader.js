import proxy from "express-http-proxy"

export const proxyWithHeader = (serviceURL) => {
    return proxy(serviceURL, {
        parseReqBody: false,
        proxyReqOptDecorator:(proxyReqOpts, srcReq) => {
            if(srcReq.user) {
                proxyReqOpts.headers["x-user-id"] = srcReq.user.userId
            }
            return proxyReqOpts
        },
        proxyErrorHandler: (err, res, next) => {
            console.error("Proxy service unavailable:", err?.code || err?.message)
            if (res.headersSent) {
                return next(err)
            }
            return res.status(503).json({
                message: "The requested service is temporarily unavailable. Please try again."
            })
        }
    })
}