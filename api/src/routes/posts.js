const express = require('express');
const { prisma } = require('../config/database');
const { authenticateToken, authenticateTokenOptional, requireAuth, canEditResource } = require('../middleware/auth');
const { validateCreatePost, validateUpdatePost, validateId, validatePagination } = require('../middleware/validation');
const { getPaginationParams, getPaginationMeta, generateUniqueSlug, generateExcerpt, sanitizeHtml } = require('../utils/helpers');

const router = express.Router();

// @route   GET /api/posts
// @desc    Obtener lista de posts
// @access  Public (con autenticación opcional para mostrar borradores propios)
router.get('/', authenticateTokenOptional, validatePagination, async (req, res) => {
  try {
    const { page, limit, skip, take } = getPaginationParams(req.query.page, req.query.limit);
    const { search, status = 'PUBLISHED', category, author, tags, isPinned } = req.query;

    // Construir filtros
    const where = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Lógica especial para mostrar borradores propios
    if (author && req.user && author === req.user.id) {
      // Si el usuario solicita sus propios posts, incluir borradores
      where.authorId = author;
      // No filtrar por status si es el propio usuario
    } else {
      // Para otros usuarios o usuarios no autenticados, solo mostrar publicados
      if (status) {
        where.status = status;
      }
      if (author) {
        where.authorId = author;
      }
    }

    if (category) {
      where.categoryId = category;
    }

    if (author) {
      where.authorId = author;
    }

    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      where.tags = {
        hasSome: tagArray
      };
    }

    if (isPinned !== undefined) {
      where.isPinned = isPinned === 'true';
    }

    // Obtener posts
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              username: true
            }
          },
          category: {
            select: {
              id: true,
              name: true,
              color: true
            }
          }
        },
        orderBy: [
          { isPinned: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take
      }),
      prisma.post.count({ where })
    ]);

    const pagination = getPaginationMeta(total, page, limit);

    res.json({
      success: true,
      data: {
        posts,
        pagination
      }
    });

  } catch (error) {
    console.error('Error obteniendo posts:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   GET /api/posts/search
// @desc    Buscar posts por título, contenido, categoría, tags o autor
// @access  Public
router.get('/search', authenticateTokenOptional, async (req, res) => {
  try {
    const { q, category, author, tags, status, page = 1, limit = 10 } = req.query;
    
    if (!q && !category && !author && !tags) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar al menos un criterio de búsqueda'
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Construir condiciones de búsqueda
    const whereConditions = {
      AND: []
    };

    // Búsqueda por texto (título, contenido, excerpt)
    if (q) {
      whereConditions.AND.push({
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { content: { contains: q, mode: 'insensitive' } },
          { excerpt: { contains: q, mode: 'insensitive' } }
        ]
      });
    }

    // Búsqueda por categoría
    if (category) {
      whereConditions.AND.push({
        category: {
          name: { contains: category, mode: 'insensitive' }
        }
      });
    }

    // Búsqueda por autor
    if (author) {
      whereConditions.AND.push({
        author: {
          OR: [
            { firstName: { contains: author, mode: 'insensitive' } },
            { lastName: { contains: author, mode: 'insensitive' } },
            { username: { contains: author, mode: 'insensitive' } }
          ]
        }
      });
    }

    // Búsqueda por tags
    if (tags) {
      const tagArray = tags.split(',').map(tag => tag.trim());
      whereConditions.AND.push({
        tags: {
          hasSome: tagArray
        }
      });
    }

    // Lógica de estado: mostrar solo publicados a menos que sea el autor
    if (status) {
      // Si se especifica un estado específico, usarlo
      whereConditions.AND.push({ status: status });
    } else {
      // Si no se especifica estado, mostrar solo publicados
      // A menos que el usuario autenticado sea el autor
      if (req.user) {
        // Usuario autenticado: mostrar publicados + sus propios borradores/archivados
        whereConditions.AND.push({
          OR: [
            { status: 'PUBLISHED' },
            { 
              AND: [
                { authorId: req.user.id },
                { status: { in: ['DRAFT', 'ARCHIVED'] } }
              ]
            }
          ]
        });
      } else {
        // Usuario no autenticado: solo publicados
        whereConditions.AND.push({ status: 'PUBLISHED' });
      }
    }

    // Ejecutar búsqueda
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: whereConditions,
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              username: true
            }
          },
          category: {
            select: {
              id: true,
              name: true,
              color: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take
      }),
      prisma.post.count({
        where: whereConditions
      })
    ]);

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Error en búsqueda:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   GET /api/posts/:id
// @desc    Obtener post por ID
// @access  Public
router.get('/:id', validateId, async (req, res) => {
  try {
    const { id } = req.params;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            color: true
          }
        }
      }
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post no encontrado'
      });
    }

    // Ya no incrementamos el conteo aquí para evitar duplicados

    res.json({
      success: true,
      data: { post }
    });

  } catch (error) {
    console.error('Error obteniendo post:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   POST /api/posts/:id/view
// @desc    Registrar vista de un post
// @access  Public
router.post('/:id/view', validateId, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que el post existe y está publicado
    const post = await prisma.post.findUnique({
      where: { id },
      select: { id: true, status: true, viewCount: true }
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post no encontrado'
      });
    }

    // Solo incrementar vistas para posts publicados
    if (post.status === 'PUBLISHED') {
      await prisma.post.update({
        where: { id },
        data: { viewCount: { increment: 1 } }
      });
    }

    res.json({
      success: true,
      message: 'Vista registrada'
    });

  } catch (error) {
    console.error('Error registrando vista:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   POST /api/posts
// @desc    Crear nuevo post
// @access  Private (Auth required)
router.post('/', authenticateToken, requireAuth, validateCreatePost, async (req, res) => {
  try {
    const { title, content, excerpt, status = 'DRAFT', categoryId, tags = [], isPinned = false } = req.body;

    // Verificar que la categoría existe
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Categoría no encontrada'
      });
    }

    // Generar slug único
    const slug = await generateUniqueSlug(prisma, title, 'post');

    // Sanitizar contenido HTML de Quill
    const sanitizedContent = sanitizeHtml(content);
    
    // Generar excerpt si no se proporciona
    const postExcerpt = excerpt || generateExcerpt(sanitizedContent);

    // Crear post
    const post = await prisma.post.create({
      data: {
        title,
        slug,
        content: sanitizedContent,
        excerpt: postExcerpt,
        status,
        categoryId,
        tags,
        isPinned,
        authorId: req.user.id,
        publishedAt: status === 'PUBLISHED' ? new Date() : null
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            color: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Post creado exitosamente',
      data: { post }
    });

  } catch (error) {
    console.error('Error creando post:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   PUT /api/posts/:id
// @desc    Actualizar post
// @access  Private (Auth required, can edit own posts)
router.put('/:id', authenticateToken, requireAuth, canEditResource('post'), validateUpdatePost, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, excerpt, status, categoryId, tags, isPinned } = req.body;

    // Verificar si el post existe
    const existingPost = await prisma.post.findUnique({
      where: { id }
    });

    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post no encontrado'
      });
    }

    // Verificar que la categoría existe si se proporciona
    if (categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: categoryId }
      });

      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Categoría no encontrada'
        });
      }
    }

    // Generar nuevo slug si el título cambió
    let slug = existingPost.slug;
    if (title && title !== existingPost.title) {
      slug = await generateUniqueSlug(prisma, title, 'post', id);
    }

    // Sanitizar contenido HTML de Quill si se proporciona
    let sanitizedContent = existingPost.content;
    if (content) {
      sanitizedContent = sanitizeHtml(content);
    }
    
    // Generar excerpt si no se proporciona y el contenido cambió
    let postExcerpt = existingPost.excerpt;
    if (content && content !== existingPost.content && !excerpt) {
      postExcerpt = generateExcerpt(sanitizedContent);
    } else if (excerpt) {
      postExcerpt = excerpt;
    }

    // Determinar fecha de publicación
    let publishedAt = existingPost.publishedAt;
    if (status === 'PUBLISHED' && existingPost.status !== 'PUBLISHED') {
      publishedAt = new Date();
    } else if (status !== 'PUBLISHED' && existingPost.status === 'PUBLISHED') {
      publishedAt = null;
    }

    // Actualizar post
    const post = await prisma.post.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content: sanitizedContent }),
        ...(excerpt !== undefined && { excerpt: postExcerpt }),
        ...(status && { status }),
        ...(categoryId && { categoryId }),
        ...(tags && { tags }),
        ...(isPinned !== undefined && { isPinned }),
        ...(title && { slug }),
        ...(status && { publishedAt })
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            color: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'Post actualizado exitosamente',
      data: { post }
    });

  } catch (error) {
    console.error('Error actualizando post:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   DELETE /api/posts/:id
// @desc    Eliminar post
// @access  Private (Auth required, can edit own posts)
router.delete('/:id', authenticateToken, requireAuth, canEditResource('post'), async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el post existe
    const existingPost = await prisma.post.findUnique({
      where: { id }
    });

    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post no encontrado'
      });
    }

    // Eliminar post
    await prisma.post.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Post eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error eliminando post:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   PUT /api/posts/:id/publish
// @desc    Publicar post
// @access  Private (Auth required, can edit own posts)
router.put('/:id/publish', authenticateToken, requireAuth, canEditResource('post'), async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el post existe
    const existingPost = await prisma.post.findUnique({
      where: { id }
    });

    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post no encontrado'
      });
    }

    // Publicar post
    const post = await prisma.post.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date()
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            color: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'Post publicado exitosamente',
      data: { post }
    });

  } catch (error) {
    console.error('Error publicando post:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   PUT /api/posts/:id/unpublish
// @desc    Despublicar post
// @access  Private (Auth required, can edit own posts)
router.put('/:id/unpublish', authenticateToken, requireAuth, canEditResource('post'), async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el post existe
    const existingPost = await prisma.post.findUnique({
      where: { id }
    });

    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post no encontrado'
      });
    }

    // Despublicar post
    const post = await prisma.post.update({
      where: { id },
      data: {
        status: 'DRAFT',
        publishedAt: null
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            color: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'Post despublicado exitosamente',
      data: { post }
    });

  } catch (error) {
    console.error('Error despublicando post:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   PUT /api/posts/:id/pin
// @desc    Fijar/desfijar post
// @access  Private (Admin only)
router.put('/:id/pin', authenticateToken, requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el post existe
    const existingPost = await prisma.post.findUnique({
      where: { id }
    });

    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post no encontrado'
      });
    }

    // Solo los administradores pueden fijar posts
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Solo los administradores pueden fijar posts'
      });
    }

    // Cambiar estado de fijado
    const post = await prisma.post.update({
      where: { id },
      data: { isPinned: !existingPost.isPinned },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            color: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: `Post ${post.isPinned ? 'fijado' : 'desfijado'} exitosamente`,
      data: { post }
    });

  } catch (error) {
    console.error('Error cambiando estado de fijado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
