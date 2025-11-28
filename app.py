#Importa Flask (el framework),
#render_template (para cargar archivos HTML),
#request (para leer datos enviados por el usuario desde formularios).
from flask import Flask, render_template, request
import math
import decimal #import re para expresiones regulares
import re #"Regular expressions": sirven para validar que la expresión matemática solo tenga caracteres permitidos.
import logging #import logging para registrar las operaciones realizadas y los errores.

decimal.getcontext().prec = 50
app = Flask(__name__)
#Crea la aplicación Flask. __name__ le indica a Flask dónde está tu archivo base.
logger = logging.getLogger(__name__)
#Crea un “logger” para registrar información y errores en la consola.
#Define la función que revisa si la expresión introducida es segura.
def validate_expression(expr):
    """Valida caracteres permitidos"""
    if len(expr) > 500:
        raise ValueError("Expresión demasiado larga")
    if expr.count('(') > 20:
        raise ValueError("Demasiados paréntesis")
    if not re.match(r'^[0-9+\-*/().,\s\w]*$', expr):
        raise ValueError("Caracteres no permitidos")
#Define una función que evalúa matemáticas, pero de manera segura (tu calculadora no ejecuta código peligroso).
def safe_eval(expr):
    """Evalúa expresión de forma segura"""
    validate_expression(expr)
    #Aquí defines qué funciones matemáticas están permitidas.
    allowed_names = {
        'sqrt': lambda x: decimal.Decimal(x).sqrt(),
        'ln': lambda x: decimal.Decimal(str(math.log(float(x)))),
        'exp': lambda x: decimal.Decimal(str(math.exp(float(x)))),
        'log': lambda x, base=10: decimal.Decimal(str(math.log(float(x), float(base)))),
        'pow': lambda x, y: decimal.Decimal(x) ** decimal.Decimal(y),
        'abs': abs,
        'sin': lambda x: decimal.Decimal(str(math.sin(float(x)))),
        'cos': lambda x: decimal.Decimal(str(math.cos(float(x)))),
        'tan': lambda x: decimal.Decimal(str(math.tan(float(x)))),
        'asin': lambda x: decimal.Decimal(str(math.asin(float(x)))),
        'acos': lambda x: decimal.Decimal(str(math.acos(float(x)))),
        'atan': lambda x: decimal.Decimal(str(math.atan(float(x)))),
        'factorial': lambda x: decimal.Decimal(math.factorial(int(x))),
        'pi': decimal.Decimal(str(math.pi)),
        'e': decimal.Decimal(str(math.e)),
        'Decimal': decimal.Decimal,
    }
    
    code = compile(expr, "<string>", "eval") #Convierte la expresión en código Python evaluable, pero no ejecutado aún.
    for name in code.co_names:
        if name not in allowed_names:
            raise NameError(f"Función no permitida: {name}")
    #Evalúa el código con solo las funciones permitidas.
    
    return str(eval(code, {"__builtins__": {}}, allowed_names))
    #eval() ejecuta la expresión matemática.
    #Se desactivan funciones internas de Python con __builtins__: {}
    #solo puede usar funciones del diccionario allowed_names.

@app.route('/', methods=['GET', 'POST']) #Acepta GET (cuando entras a la página) y POST (cuando envías el formulario).
def home():
    result = None
    error = None
    expression = ''
    #Variables iniciales para mostrar datos en la pantalla.
    if request.method == 'POST':
        expression = request.form.get('expression', '').strip() #Obtiene lo que escribió el usuario en el input llamado "expression".
        try:
            if expression:
                result = safe_eval(expression)
                logger.info(f"✓ {expression} = {result}")
            else:
                error = "Por favor escribe una expresión."
        except Exception as e:
            error = f"Error: {str(e)}"
            logger.error(f"✗ {expression} - {error}")
    #Si algo falla (caracteres, funciones, división por cero, etc.)
    #Se muestra un mensaje bonito para el usuario
    #Se registra el error en la consola.
    return render_template('index.html', result=result, error=error, expression=expression)
    #Envía variables al archivo index.html, ese archivo se encarga de mostrar el resultado o el error.
if __name__ == '__main__':
    app.run(debug=True)
#Si ejecutas python app.py → inicia el servidor.
#debug=True recarga automáticamente cada vez que guardas el archivo.

