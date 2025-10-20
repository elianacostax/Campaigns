const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  try {
    // Crear administrador por defecto
    const adminPassword = await bcrypt.hash('Admin123!', 12);
    
    const admin = await prisma.user.upsert({
      where: { email: 'admin@campaigns.com' },
      update: {},
      create: {
        email: 'admin@campaigns.com',
        username: 'admin',
        password: adminPassword,
        firstName: 'Administrador',
        lastName: 'Sistema',
        role: 'ADMIN',
        isActive: true
      }
    });

    console.log('Usuario administrador creado:', admin.email);

    // Crear categorías por defecto
    const categories = [
      {
        name: 'Phishing',
        description: 'Campañas de phishing y técnicas de ingeniería social',
        color: '#FF6B6B'
      },
      {
        name: 'Malware',
        description: 'Análisis de malware y vectores de ataque',
        color: '#4ECDC4'
      },
      {
        name: 'Red Team',
        description: 'Ejercicios de red team y simulaciones de ataque',
        color: '#45B7D1'
      },
      {
        name: 'Blue Team',
        description: 'Estrategias de defensa y detección',
        color: '#96CEB4'
      },
      {
        name: 'Concienciación',
        description: 'Programas de concienciación en ciberseguridad',
        color: '#FFEAA7'
      },
      {
        name: 'Compliance',
        description: 'Cumplimiento normativo y regulaciones',
        color: '#DDA0DD'
      }
    ];

    for (const categoryData of categories) {
      const category = await prisma.category.upsert({
        where: { name: categoryData.name },
        update: {},
        create: categoryData
      });
      console.log(`Categoría creada: ${category.name}`);
    }

    // Crear algunos posts de ejemplo
    const phishingCategory = await prisma.category.findUnique({
      where: { name: 'Phishing' }
    });

    const malwareCategory = await prisma.category.findUnique({
      where: { name: 'Malware' }
    });

    const redTeamCategory = await prisma.category.findUnique({
      where: { name: 'Red Team' }
    });

    const posts = [
      {
        title: 'Campaña de Phishing: Simulación de Banco Falso',
        slug: 'campana-phishing-simulacion-banco-falso',
        content: `
          <h2>Resumen de la Campaña</h2>
          <p>Durante el mes de enero, se ejecutó una campaña de phishing simulando un banco local para evaluar la respuesta de los empleados ante este tipo de amenazas.</p>
          
          <h3>Metodología</h3>
          <ul>
            <li>Creación de un sitio web falso idéntico al banco oficial</li>
            <li>Envío de emails masivos con enlaces maliciosos</li>
            <li>Simulación de llamadas telefónicas de "verificación"</li>
            <li>Análisis del comportamiento de los usuarios objetivo</li>
          </ul>
          
          <h3>Resultados</h3>
          <p>La campaña reveló que el 23% de los empleados hicieron clic en los enlaces maliciosos, mientras que el 8% proporcionó información sensible.</p>
          
          <h3>Recomendaciones</h3>
          <p>Se recomienda implementar un programa de concienciación más robusto y mejorar los filtros de email corporativo.</p>
        `,
        excerpt: 'Campaña de phishing simulando un banco local para evaluar la respuesta de los empleados ante amenazas de ingeniería social.',
        status: 'PUBLISHED',
        categoryId: phishingCategory.id,
        tags: ['phishing', 'simulación', 'banco', 'ingeniería social'],
        isPinned: true,
        publishedAt: new Date('2024-01-15'),
        authorId: admin.id
      },
      {
        title: 'Análisis de Ransomware: Variante LockBit 3.0',
        slug: 'analisis-ransomware-variante-lockbit-3-0',
        content: `
          <h2>Introducción</h2>
          <p>El ransomware LockBit 3.0 representa una evolución significativa en las técnicas de ataque, con nuevas capacidades de evasión y propagación.</p>
          
          <h3>Características Principales</h3>
          <ul>
            <li>Doble cifrado de archivos con algoritmos AES y RSA</li>
            <li>Capacidad de propagación lateral en redes corporativas</li>
            <li>Eliminación de copias de seguridad automáticas</li>
            <li>Comunicación cifrada con servidores de comando y control</li>
          </ul>
          
          <h3>Vectores de Ataque</h3>
          <p>Los atacantes utilizan principalmente:</p>
          <ul>
            <li>Exploits de vulnerabilidades en servicios RDP</li>
            <li>Phishing con archivos adjuntos maliciosos</li>
            <li>Compromiso de credenciales mediante técnicas de fuerza bruta</li>
          </ul>
          
          <h3>Medidas de Mitigación</h3>
          <p>Para protegerse contra LockBit 3.0, se recomienda:</p>
          <ul>
            <li>Implementar segmentación de red</li>
            <li>Mantener copias de seguridad offline</li>
            <li>Actualizar regularmente los sistemas</li>
            <li>Capacitar al personal en reconocimiento de amenazas</li>
          </ul>
        `,
        excerpt: 'Análisis detallado de la variante LockBit 3.0, sus características, vectores de ataque y medidas de mitigación recomendadas.',
        status: 'PUBLISHED',
        categoryId: malwareCategory.id,
        tags: ['ransomware', 'lockbit', 'malware', 'análisis'],
        isPinned: false,
        publishedAt: new Date('2024-01-20'),
        authorId: admin.id
      },
      {
        title: 'Ejercicio Red Team: Penetración de Red Corporativa',
        slug: 'ejercicio-red-team-penetracion-red-corporativa',
        content: `
          <h2>Objetivos del Ejercicio</h2>
          <p>Evaluar la seguridad de la red corporativa mediante un ejercicio de penetración controlado que simule un ataque real.</p>
          
          <h3>Fases del Ataque</h3>
          <h4>1. Reconocimiento</h4>
          <ul>
            <li>Análisis de información pública disponible</li>
            <li>Escaneo de puertos y servicios expuestos</li>
            <li>Identificación de vulnerabilidades conocidas</li>
          </ul>
          
          <h4>2. Acceso Inicial</h4>
          <ul>
            <li>Explotación de vulnerabilidad en servidor web</li>
            <li>Obtención de credenciales mediante phishing</li>
            <li>Uso de credenciales por defecto en dispositivos IoT</li>
          </ul>
          
          <h4>3. Escalación de Privilegios</h4>
          <ul>
            <li>Explotación de vulnerabilidades locales</li>
            <li>Uso de herramientas de post-explotación</li>
            <li>Acceso a cuentas de administrador</li>
          </ul>
          
          <h4>4. Persistencia</h4>
          <ul>
            <li>Creación de cuentas backdoor</li>
            <li>Instalación de malware persistente</li>
            <li>Modificación de configuraciones del sistema</li>
          </ul>
          
          <h3>Resultados</h3>
          <p>El ejercicio reveló múltiples vulnerabilidades críticas que permitieron el acceso completo a la red en menos de 48 horas.</p>
          
          <h3>Recomendaciones</h3>
          <p>Se implementaron las siguientes mejoras:</p>
          <ul>
            <li>Parcheo inmediato de vulnerabilidades críticas</li>
            <li>Implementación de segmentación de red</li>
            <li>Mejora de los controles de acceso</li>
            <li>Capacitación del personal en seguridad</li>
          </ul>
        `,
        excerpt: 'Ejercicio de red team para evaluar la seguridad de la red corporativa mediante un ataque simulado controlado.',
        status: 'PUBLISHED',
        categoryId: redTeamCategory.id,
        tags: ['red team', 'penetración', 'ejercicio', 'seguridad'],
        isPinned: false,
        publishedAt: new Date('2024-01-25'),
        authorId: admin.id
      }
    ];

    for (const postData of posts) {
      const post = await prisma.post.create({
        data: postData
      });
      console.log(`Post creado: ${post.title}`);
    }

    // Crear algunos usuarios de ejemplo
    const memberPassword = await bcrypt.hash('Member123!', 12);
    
    const members = [
      {
        email: 'analista1@campaigns.com',
        username: 'analista1',
        password: memberPassword,
        firstName: 'María',
        lastName: 'González',
        role: 'MEMBER',
        createdById: admin.id
      },
      {
        email: 'analista2@campaigns.com',
        username: 'analista2',
        password: memberPassword,
        firstName: 'Carlos',
        lastName: 'Rodríguez',
        role: 'MEMBER',
        createdById: admin.id
      }
    ];

    for (const memberData of members) {
      const member = await prisma.user.create({
        data: memberData
      });
      console.log(`Miembro creado: ${member.email}`);
    }

    console.log('Seed completado exitosamente!');
    console.log('\nCredenciales de acceso:');
    console.log('Administrador:');
    console.log('   Email: admin@campaigns.com');
    console.log('   Contraseña: Admin123!');
    console.log('\nMiembros:');
    console.log('   Email: analista1@campaigns.com | Contraseña: Member123!');
    console.log('   Email: analista2@campaigns.com | Contraseña: Member123!');

  } catch (error) {
    console.error('Error durante el seed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
