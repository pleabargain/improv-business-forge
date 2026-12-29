(module
  (memory (export "memory") 1)
  (func $seed (export "seed") (param $p0 i32) (param $p1 i32) (param $p2 i32) (param $p3 i32) (result i32)
    (local $scratch i32)
    local.get 0
    i32.const 73856093
    i32.mul
    local.get 1
    i32.const 19349663
    i32.mul
    i32.add
    local.get 2
    i32.const 83492791
    i32.mul
    i32.add
    local.get 3
    i32.const 2654435761
    i32.mul
    i32.add
    i32.const 2147483647
    i32.rem_u
  )
  (func $pick (export "pick") (param $p0 i32) (param $p1 i32) (param $p2 i32) (result i32)
    (local $scratch i32)
    local.get 0
    local.get 1
    i32.const 1103515245
    i32.mul
    i32.add
    i32.const 12345
    i32.add
    i32.const 2147483647
    i32.rem_u
    local.get 2
    i32.rem_u
  )
  (func $score (export "score") (param $p0 i32) (param $p1 i32) (param $p2 i32) (param $p3 i32) (result i32)
    (local $scratch i32)
    i32.const 30
    local.get 0
    i32.const 12
    i32.mul
    i32.add
    local.get 1
    i32.const 8
    i32.mul
    i32.add
    local.get 2
    i32.const 6
    i32.mul
    i32.add
    local.get 3
    i32.const 4
    i32.mul
    i32.add
    local.set $scratch
    local.get $scratch
    i32.const 12
    i32.lt_s
    if (result i32)
      i32.const 12
    else
      local.get $scratch
      i32.const 97
      i32.gt_s
      if (result i32)
        i32.const 97
      else
        local.get $scratch
      end
    end
  )
)
