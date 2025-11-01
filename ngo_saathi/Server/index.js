// Middleware
app.use(cors());

// Increase payload size limit for handling large base64 images
app.use(express.json({ limit: '150mb' }));
app.use(express.urlencoded({ limit: '150mb', extended: true })); 