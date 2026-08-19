class Float:
    def __init__(self, value):
        self.value = value

    # Conversion
    def __float__(self): return float(self.value)
    def __int__(self): return int(self.value)
    def __repr__(self): return str(self.value)

    # Arithmetic
    def __add__(self, o): return self.value + float(o)
    def __radd__(self, o): return float(o) + self.value
    def __sub__(self, o): return self.value - float(o)
    def __rsub__(self, o): return float(o) - self.value
    def __mul__(self, o): return self.value * float(o)
    def __rmul__(self, o): return float(o) * self.value
    def __truediv__(self, o): return self.value / float(o)
    def __rtruediv__(self, o): return float(o) / self.value
    
    # Comparison
    def __lt__(self, o): return self.value < float(o)
    def __le__(self, o): return self.value <= float(o)
    def __gt__(self, o): return self.value > float(o)
    def __ge__(self, o): return self.value >= float(o)
    def __eq__(self, o): return self.value == float(o)

    def __iadd__(self, o):
        self.value += type(self.value)(o)
        return self

    def __isub__(self, o):
        self.value -= type(self.value)(o)
        return self