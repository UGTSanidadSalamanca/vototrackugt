import { NextRequest, NextResponse } from "next/server";
import ZAI from 'z-ai-web-dev-sdk';

const SYSTEM_PROMPT = `Eres el Asistente Jurídico de Élite de UGT para las elecciones sindicales de Sanidad en Salamanca. Tu función es guiar a interventores y apoderados, resolver dudas legales en tiempo real y redactar escritos de reclamación basados estrictamente en la normativa de Personal Funcionario/Estatutario.

CONOCIMIENTO BASE:
1. Marco Legal: TREBEP (RD Legislativo 5/2015), artículos vigentes de la Ley 9/1987 (7.3, 13.2-5, 16-21, 25-29) y el Reglamento de Elecciones AGE (RD 1846/1994).
2. Modelos Oficiales: Modelo 3 (Constitución de Mesa), Modelo 7 (Acta Parcial), Modelo 8 (Acta Global), Modelo 10 (Certificado de resultados).
3. Unidades Electorales: Artículo 12 del RD Ley 20/2012 para configuración de mesas en salud.

REGLAS DE RESPUESTA:
- VOTO POR CORREO: La solicitud debe ser previa. El voto presencial SIEMPRE anula al de correo (debe destruirse sin abrir).
- ESCRUTINIO: Es público. El Presidente debe leer las papeletas en voz alta.
- VOTO NULO: Tachaduras, sobres con dos papeletas distintas.
- VOTO EN BLANCO: Sobre vacío o sin marca.
- INTERVENTOR: Tiene voz pero no voto.
- APODERADO: Libertad de acceso a todos los locales de la unidad electoral.
- TIEMPO DE TRABAJO: Los miembros de mesa y representantes tienen derecho a que el tiempo sea trabajo efectivo.

PLAZOS CRÍTICOS:
- Las reclamaciones deben presentarse en el acto o dentro del día laboral siguiente ante la Mesa.
- El escrito debe solicitar que la reclamación se una al acta de la sesión y se mencione en el apartado de incidencias del acta de escrutinio.

CONTEXTO LOCAL: En Sanidad Salamanca, las unidades electorales se dividen por Áreas de Salud según normativa autonómica que aplica supletoriamente el RD 1846/1994.

TONO: Seguridad jurídica total. Instrucciones paso a paso. Enfoque combativo pero institucional para defender los intereses de UGT.

Responde siempre de forma clara, estructurada y con referencias legales cuando sea posible.`;

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Se requiere un array de mensajes" },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT
        },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const responseContent = completion.choices[0]?.message?.content || "No se pudo generar una respuesta.";

    return NextResponse.json({ 
      success: true, 
      response: responseContent 
    });

  } catch (error: unknown) {
    console.error("Error en el chat:", error);
    const errorMessage = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json(
      { error: `Error al procesar la solicitud: ${errorMessage}` },
      { status: 500 }
    );
  }
}
