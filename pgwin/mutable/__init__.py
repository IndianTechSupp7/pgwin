import builtins
from .float import Float
from .int import Int
from .bool import Bool  # Ensure your class in bool.py is named 'Bool' (capital B)

# Use builtins explicitly to avoid any confusion with module names
TYPES = {
    builtins.float: Float,
    builtins.int: Int,
    builtins.bool: Bool,
}

class Value:
    def __new__(cls, value):
        vtype = builtins.type(value) # Use the real type() function
        
        # Look up the mutable class
        base_class = TYPES.get(vtype)
        
        if base_class is None:
            # Fallback logic using explicit builtins
            if builtins.isinstance(value, builtins.bool):
                base_class = Bool
            elif builtins.isinstance(value, builtins.int):
                base_class = Int
            elif builtins.isinstance(value, builtins.float):
                base_class = Float
            else:
                base_class = builtins.object

        name = f"Val_{base_class.__name__}"
        # Create the dynamic class
        DynamicClass = builtins.type(name, (cls, base_class), {})
        
        # object.__new__ is safe as it's a keyword usually not shadowed
        return builtins.object.__new__(DynamicClass)