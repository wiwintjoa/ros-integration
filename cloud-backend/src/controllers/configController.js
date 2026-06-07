export function getConfig(req, res) {
    // Get the origin of the request to determine which URLs to return
    const clientHost = req.headers.host || req.headers['x-forwarded-host'] || 'localhost:3000';
    const clientOrigin = req.headers.origin || '';
    
    let wsUrl = process.env.VITE_WS_URL || 'ws://localhost:3000';
    let apiUrl = process.env.VITE_API_URL || 'http://localhost:3000';
    
    // Smart URL detection:
    // If client is from localhost (development), use localhost URLs
    // If client is from Docker network, use service names
    // Otherwise use environment variables
    if (clientOrigin.includes('localhost') || clientOrigin.includes('127.0.0.1')) {
        // Local development - use localhost
        wsUrl = 'ws://localhost:3000';
        apiUrl = 'http://localhost:3000';
    } else if (process.env.NODE_ENV === 'development' || clientHost.includes('localhost')) {
        // Fallback for development without origin header
        wsUrl = 'ws://localhost:3000';
        apiUrl = 'http://localhost:3000';
    }
    // Otherwise use environment variables (Docker/production)

    const config = {
        // URLs that frontend needs
        wsUrl,
        apiUrl,
        
        // Backend info
        port: process.env.PORT || 3000,
        environment: process.env.NODE_ENV || 'development',
        
        // Any other service addresses can go here
        rosPluginUrl: process.env.ROS_PLUGIN_URL,
    };

    res.json(config);
}