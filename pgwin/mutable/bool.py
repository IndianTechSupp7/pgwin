class Bool:
    def __init__(self, value):
        self.value = bool(value)

    # Conversion
    def __bool__(self): return bool(self.value)
    def __int__(self): return 1 if self.value else 0
    def __repr__(self): return str(self.value)

    # Logic Operations
    def __and__(self, o): return self.value and bool(o)
    def __or__(self, o): return self.value or bool(o)
    def __xor__(self, o): return self.value != bool(o)
    def __invert__(self): return not self.value

    # Comparison
    def __eq__(self, o): return self.value == bool(o)
    
    # Allow it to act like 0/1 in math
    def __add__(self, o): return int(self.value) + int(o)