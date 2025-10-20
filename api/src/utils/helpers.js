// Función para generar slug a partir de un título
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remover caracteres especiales
    .replace(/[\s_-]+/g, '-') // Reemplazar espacios y guiones con un solo guión
    .replace(/^-+|-+$/g, ''); // Remover guiones al inicio y final
};

// Función para generar slug único
const generateUniqueSlug = async (prisma, title, model = 'post', excludeId = null) => {
  let baseSlug = generateSlug(title);
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const whereClause = { slug };
    if (excludeId) {
      whereClause.id = { not: excludeId };
    }

    const existingRecord = await prisma[model].findFirst({
      where: whereClause
    });

    if (!existingRecord) {
      break;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// Función para generar excerpt a partir del contenido
const generateExcerpt = (content, maxLength = 160) => {
  // Remover HTML tags si los hay
  const plainText = content.replace(/<[^>]*>/g, '');
  
  if (plainText.length <= maxLength) {
    return plainText;
  }

  // Encontrar el último espacio antes del límite
  const truncated = plainText.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');

  if (lastSpace > 0) {
    return truncated.substring(0, lastSpace) + '...';
  }

  return truncated + '...';
};

// Función para validar email
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Función para validar URL
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Función para sanitizar HTML (específicamente para Quill.js)
const sanitizeHtml = (html) => {
  // Tags permitidos para Quill.js
  const allowedTags = [
    'p', 'br', 'strong', 'em', 'u', 's', 'strike', 'del',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
    'a', 'img', 'span', 'div',
    'table', 'thead', 'tbody', 'tr', 'th', 'td'
  ];
  
  // Atributos permitidos
  const allowedAttributes = {
    'a': ['href', 'target', 'rel'],
    'img': ['src', 'alt', 'width', 'height'],
    'span': ['style'],
    'div': ['style'],
    'table': ['style'],
    'th': ['style'],
    'td': ['style']
  };
  
  // Remover scripts y estilos peligrosos
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  sanitized = sanitized.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
  
  // Remover atributos peligrosos
  sanitized = sanitized.replace(/on\w+="[^"]*"/gi, '');
  sanitized = sanitized.replace(/javascript:/gi, '');
  
  // Limpiar estilos peligrosos pero mantener algunos seguros
  sanitized = sanitized.replace(/style="[^"]*"/gi, (match) => {
    const styleContent = match.match(/style="([^"]*)"/)[1];
    const safeStyles = styleContent
      .split(';')
      .filter(style => {
        const [property] = style.split(':');
        const safeProperties = [
          'color', 'background-color', 'font-size', 'font-weight', 
          'font-style', 'text-align', 'text-decoration', 'margin',
          'padding', 'border', 'width', 'height'
        ];
        return safeProperties.includes(property.trim());
      })
      .join(';');
    
    return safeStyles ? `style="${safeStyles}"` : '';
  });
  
  return sanitized;
};

// Función para formatear fecha
const formatDate = (date, locale = 'es-ES') => {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Función para calcular tiempo transcurrido
const getTimeAgo = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now - past) / 1000);

  if (diffInSeconds < 60) {
    return 'hace un momento';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `hace ${diffInMinutes} minuto${diffInMinutes > 1 ? 's' : ''}`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `hace ${diffInMonths} mes${diffInMonths > 1 ? 'es' : ''}`;
  }

  const diffInYears = Math.floor(diffInMonths / 12);
  return `hace ${diffInYears} año${diffInYears > 1 ? 's' : ''}`;
};

// Función para generar código aleatorio
const generateRandomCode = (length = 8) => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

// Función para paginación
const getPaginationParams = (page = 1, limit = 10) => {
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  
  return {
    skip: (pageNum - 1) * limitNum,
    take: Math.min(limitNum, 100), // Máximo 100 elementos por página
    page: pageNum,
    limit: limitNum
  };
};

// Función para calcular metadatos de paginación
const getPaginationMeta = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
    nextPage: page < totalPages ? page + 1 : null,
    prevPage: page > 1 ? page - 1 : null
  };
};

module.exports = {
  generateSlug,
  generateUniqueSlug,
  generateExcerpt,
  isValidEmail,
  isValidUrl,
  sanitizeHtml,
  formatDate,
  getTimeAgo,
  generateRandomCode,
  getPaginationParams,
  getPaginationMeta
};
